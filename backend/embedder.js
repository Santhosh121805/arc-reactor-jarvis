import dotenv from 'dotenv';

dotenv.config();

class Embedder {
  /**
   * Generate embeddings for text
   * For production, use OpenAI's text-embedding-3-small
   * This is a simple mock implementation
   */
  async embed(text) {
    try {
      // Simple hash-based embedding for demo
      const words = text.toLowerCase().split(/\s+/);
      const embedding = new Array(1536).fill(0);

      for (let i = 0; i < words.length; i++) {
        const word = words[i];
        const hash = this._hash(word);
        for (let j = 0; j < 16; j++) {
          embedding[(hash + i * j + j) % 1536] += Math.sin(hash * (j + 1) / 1000);
        }
      }

      // Normalize
      const magnitude = Math.sqrt(embedding.reduce((sum, x) => sum + x * x, 0));
      if (magnitude > 0) {
        return embedding.map(x => x / magnitude);
      }
      return embedding;
    } catch (error) {
      console.error('Error generating embedding:', error);
      return new Array(1536).fill(0);
    }
  }

  /**
   * Embed multiple texts
   */
  async embedMany(texts) {
    return Promise.all(texts.map(text => this.embed(text)));
  }

  /**
   * Similarity between two embeddings
   */
  similarity(emb1, emb2) {
    let dotProduct = 0;
    for (let i = 0; i < emb1.length; i++) {
      dotProduct += emb1[i] * emb2[i];
    }
    return dotProduct;
  }

  /**
   * Distance between two embeddings
   */
  distance(emb1, emb2) {
    return 1 - this.similarity(emb1, emb2);
  }

  /**
   * Simple hash function for strings
   */
  _hash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }
}

export default new Embedder();
