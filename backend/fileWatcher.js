import chokidar from 'chokidar';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import llmService from './llm.js';
import qdrant from './qdrant.js';

dotenv.config();

class FileWatcher {
  constructor() {
    this.projectPath = process.env.DEVELOPER_PROJECT_PATH || '.';
    this.extensions = (process.env.WATCH_EXTENSIONS || '.ts,.tsx,.js,.jsx,.py').split(',');
    this.ignorePatterns = (process.env.IGNORE_PATTERNS || 'node_modules,dist,build,.git').split(',');
    this.watcher = null;
    this.debounceTimers = new Map();
  }

  start() {
    const watchOptions = {
      ignored: (filepath) => {
        return this.ignorePatterns.some(pattern => filepath.includes(pattern));
      },
      persistent: true,
      awaitWriteFinish: {
        stabilityThreshold: 1000,
        pollInterval: 100,
      },
    };

    this.watcher = chokidar.watch(this.projectPath, watchOptions);

    this.watcher
      .on('add', (filepath) => this._handleFileChange('add', filepath))
      .on('change', (filepath) => this._handleFileChange('change', filepath))
      .on('unlink', (filepath) => this._handleFileDelete(filepath))
      .on('error', (error) => console.error('Watcher error:', error))
      .on('ready', () => console.log('👀 File watcher started'));

    // Cleanup old sessions every 5 minutes
    setInterval(() => {
      console.log('🧹 Cleaning up old sessions...');
    }, 5 * 60 * 1000);
  }

  stop() {
    if (this.watcher) {
      this.watcher.close();
      console.log('👁️ File watcher stopped');
    }
  }

  _handleFileChange(type, filepath) {
    const ext = path.extname(filepath);
    if (!this.extensions.includes(ext)) return;

    // Debounce rapid changes
    const debounceKey = filepath;
    if (this.debounceTimers.has(debounceKey)) {
      clearTimeout(this.debounceTimers.get(debounceKey));
    }

    const timer = setTimeout(async () => {
      try {
        const content = fs.readFileSync(filepath, 'utf-8');
        const relPath = path.relative(this.projectPath, filepath);

        console.log(`📝 ${type === 'add' ? 'Added' : 'Modified'}: ${relPath}`);

        // Extract and store code blocks
        const blocks = this._extractBlocks(content, filepath);
        for (const block of blocks) {
          try {
            const embedding = await llmService.generateEmbedding(block.code);
            await qdrant.storeCodeBlock(
              uuidv4(),
              block.code,
              {
                filename: relPath,
                language: this._detectLanguage(ext),
                lineStart: block.lineStart,
                lineEnd: block.lineEnd,
                description: block.description,
              },
              embedding
            );
          } catch (error) {
            console.error(`Error indexing block from ${relPath}:`, error);
          }
        }
      } catch (error) {
        console.error(`Error handling file change for ${filepath}:`, error);
      } finally {
        this.debounceTimers.delete(debounceKey);
      }
    }, 500);

    this.debounceTimers.set(debounceKey, timer);
  }

  _handleFileDelete(filepath) {
    const ext = path.extname(filepath);
    if (!this.extensions.includes(ext)) return;

    const relPath = path.relative(this.projectPath, filepath);
    console.log(`🗑️  Deleted: ${relPath}`);
    // In production, implement proper cleanup in Qdrant
  }

  _extractBlocks(content, filepath) {
    // Simple extraction - in production, use AST parsing
    const lines = content.split('\n');
    const blocks = [];
    let current = [];

    for (let i = 0; i < lines.length; i++) {
      current.push(lines[i]);

      if (current.length >= 30 || lines[i].match(/^(class|function|const.*=>|export|async)/)) {
        const code = current.join('\n').trim();
        if (code.length > 20) {
          blocks.push({
            code,
            lineStart: i - current.length + 2,
            lineEnd: i + 1,
            description: code.split('\n')[0].substring(0, 100),
          });
          current = [];
        }
      }
    }

    return blocks;
  }

  _detectLanguage(ext) {
    const map = {
      '.ts': 'typescript',
      '.tsx': 'typescript',
      '.js': 'javascript',
      '.jsx': 'javascript',
      '.py': 'python',
      '.go': 'go',
    };
    return map[ext] || 'text';
  }
}

export default new FileWatcher();
