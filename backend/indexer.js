import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import llmService from './llm.js';
import qdrant from './qdrant.js';
import dotenv from 'dotenv';

dotenv.config();

class CodeIndexer {
  constructor() {
    this.extensions = (process.env.WATCH_EXTENSIONS || '.ts,.tsx,.js,.jsx,.py').split(',');
    this.ignorePatterns = (process.env.IGNORE_PATTERNS || 'node_modules,dist,build').split(',');
    this.projectPath = process.env.DEVELOPER_PROJECT_PATH || '.';
  }

  async indexProject() {
    console.log('📑 Starting code indexing...');
    const files = this._getAllFiles(this.projectPath);
    
    let indexed = 0;
    for (const file of files) {
      try {
        await this.indexFile(file);
        indexed++;
      } catch (error) {
        console.error(`✗ Error indexing ${file}:`, error.message);
      }
    }

    console.log(`✅ Indexed ${indexed} files`);
    return indexed;
  }

  async indexFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf-8');
    const ext = path.extname(filePath);
    const relPath = path.relative(this.projectPath, filePath);

    if (!this.extensions.includes(ext)) {
      return;
    }

    // Split into logical chunks (functions, classes, or every 50 lines)
    const chunks = this._splitIntoChunks(content, filePath);

    for (const chunk of chunks) {
      try {
        const embedding = await llmService.generateEmbedding(chunk.code);
        await qdrant.storeCodeBlock(
          uuidv4(),
          chunk.code,
          {
            filename: relPath,
            language: this._detectLanguage(ext),
            lineStart: chunk.lineStart,
            lineEnd: chunk.lineEnd,
            description: chunk.description,
          },
          embedding
        );
      } catch (error) {
        console.error(`Error storing chunk from ${relPath}:`, error);
      }
    }
  }

  _getAllFiles(dir, fileList = []) {
    const files = fs.readdirSync(dir);

    for (const file of files) {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);

      // Skip ignored patterns
      if (this.ignorePatterns.some(pattern => fullPath.includes(pattern))) {
        continue;
      }

      if (stat.isDirectory()) {
        this._getAllFiles(fullPath, fileList);
      } else if (this.extensions.some(ext => file.endsWith(ext))) {
        fileList.push(fullPath);
      }
    }

    return fileList;
  }

  _splitIntoChunks(content, filePath) {
    const lines = content.split('\n');
    const chunks = [];
    let currentChunk = [];
    let currentLineStart = 1;

    for (let i = 0; i < lines.length; i++) {
      currentChunk.push(lines[i]);

      // Split on:
      // - Every 40 lines
      // - After closing braces for functions/classes
      // - When chunk reaches reasonable size
      if (
        currentChunk.length >= 40 ||
        (currentChunk.join('\n').length > 1000 && lines[i].match(/^[})]?\s*$/))
      ) {
        const code = currentChunk.join('\n').trim();
        if (code.length > 10) {
          chunks.push({
            code,
            lineStart: currentLineStart,
            lineEnd: i + 1,
            description: this._extractDescription(code),
          });
        }
        currentChunk = [];
        currentLineStart = i + 2;
      }
    }

    // Add remaining chunk
    if (currentChunk.length > 0) {
      const code = currentChunk.join('\n').trim();
      if (code.length > 10) {
        chunks.push({
          code,
          lineStart: currentLineStart,
          lineEnd: lines.length,
          description: this._extractDescription(code),
        });
      }
    }

    return chunks;
  }

  _extractDescription(code) {
    // Try to extract function/class name
    const classMatch = code.match(/class\s+(\w+)/);
    if (classMatch) return `Class: ${classMatch[1]}`;

    const functionMatch = code.match(/(?:function|const|async)\s+(\w+)/);
    if (functionMatch) return `Function: ${functionMatch[1]}`;

    const firstLine = code.split('\n')[0];
    return firstLine.substring(0, 100);
  }

  _detectLanguage(ext) {
    const languageMap = {
      '.ts': 'typescript',
      '.tsx': 'typescript',
      '.js': 'javascript',
      '.jsx': 'javascript',
      '.py': 'python',
      '.go': 'go',
      '.java': 'java',
      '.cpp': 'cpp',
      '.c': 'c',
      '.rb': 'ruby',
    };
    return languageMap[ext] || 'text';
  }
}

// Run indexer
const indexer = new CodeIndexer();
await qdrant.initialize();
await indexer.indexProject();
console.log('✅ Indexing complete');
