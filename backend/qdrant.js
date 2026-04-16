import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

class QdrantWrapper {
  constructor() {
    this.baseURL = process.env.QDRANT_URL || 'http://localhost:6333';
    this.apiKey = process.env.QDRANT_API_KEY;
    this.collectionName = 'code-context';
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: this.apiKey ? { 'api-key': this.apiKey } : {},
    });
  }

  async initialize() {
    try {
      // Check if collection exists
      const collResponse = await this.client.get('/collections');
      const exists = collResponse.data?.result?.collections?.some(c => c.name === this.collectionName);

      if (!exists) {
        console.log(`📦 Creating collection: ${this.collectionName}`);
        await this.client.put(`/collections/${this.collectionName}`, {
          vectors: {
            size: 1536,
            distance: 'Cosine',
          },
          optimizers_config: {
            default_segment_number: 2,
          },
        });
      }
      console.log('✅ Qdrant initialized');
      return true;
    } catch (error) {
      console.error('❌ Qdrant initialization failed:', error.message);
      // Allow graceful degradation if Qdrant is not available
      return false;
    }
  }

  async storeCodeBlock(id, code, metadata, embedding) {
    try {
      const pointId = this._hashId(id);
      await this.client.put(`/collections/${this.collectionName}/points?wait=true`, {
        points: [
          {
            id: pointId,
            vector: embedding,
            payload: {
              id,
              code,
              filename: metadata.filename,
              language: metadata.language,
              lineStart: metadata.lineStart,
              lineEnd: metadata.lineEnd,
              description: metadata.description,
              type: 'code_block',
              timestamp: new Date().toISOString(),
            },
          },
        ],
      });
      console.log(`✓ Stored: ${metadata.filename} (${metadata.lineStart}-${metadata.lineEnd})`);
      return id;
    } catch (error) {
      console.error('Error storing code block:', error.message);
      // Graceful degradation
      return id;
    }
  }

  async searchSimilar(embedding, limit = 5) {
    try {
      const response = await this.client.post(`/collections/${this.collectionName}/points/search`, {
        vector: embedding,
        limit,
        with_payload: true,
      });

      return response.data?.result?.map(r => ({
        id: r.payload?.id,
        code: r.payload?.code,
        filename: r.payload?.filename,
        language: r.payload?.language,
        score: r.score,
        metadata: r.payload,
      })) || [];
    } catch (error) {
      console.error('Error searching:', error.message);
      return [];
    }
  }

  async deleteOldBlocks(beforeTimestamp) {
    try {
      // Soft delete - in production, implement proper cleanup
      console.log(`🧹 Cleanup requested for records before ${beforeTimestamp}`);
    } catch (error) {
      console.error('Error deleting:', error.message);
    }
  }

  async getStats() {
    try {
      const response = await this.client.get(`/collections/${this.collectionName}`);
      const points_count = response.data?.result?.points_count || 0;
      return {
        pointCount: points_count,
        vectorSize: 1536,
      };
    } catch (error) {
      console.error('Error getting stats:', error.message);
      return { pointCount: 0, vectorSize: 1536 };
    }
  }

  _hashId(id) {
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      const char = id.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return Math.abs(hash) % 4294967295;
  }
}

export default new QdrantWrapper();
