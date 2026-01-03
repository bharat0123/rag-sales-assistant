import { FaissStore } from '@langchain/community/vectorstores/faiss';
import { OpenAIEmbeddings } from '@langchain/openai';
import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';
import { Embeddings } from '@langchain/core/embeddings';
import { Document } from '@langchain/core/documents';
import { config } from '../config/env';
import * as fs from 'fs';
import * as path from 'path';

export class VectorStoreService {
  private vectorStore: FaissStore | null = null;
  private embeddings: Embeddings;
  private isInitialized: boolean = false;

  constructor() {
    this.embeddings = this.createEmbeddings();
  }

  private createEmbeddings(): Embeddings {
    switch (config.embeddingProvider) {
      case 'gemini':
        if (!config.geminiApiKey) {
          throw new Error('GEMINI_API_KEY is required when EMBEDDING_PROVIDER is set to "gemini"');
        }
        return new GoogleGenerativeAIEmbeddings({
          model: config.geminiEmbeddingModel,
          apiKey: config.geminiApiKey,
        });

      case 'openai':
      default:
        if (!config.openaiApiKey) {
          throw new Error('OPENAI_API_KEY is required when EMBEDDING_PROVIDER is set to "openai"');
        }
        return new OpenAIEmbeddings({
          openAIApiKey: config.openaiApiKey,
        });
    }
  }

  async initialize(): Promise<void> {
    if (this.isInitialized && this.vectorStore) {
      return;
    }

    const storePath = config.vectorStorePath;
    const storeDir = path.dirname(storePath);

    // Create directory if it doesn't exist
    if (!fs.existsSync(storeDir)) {
      fs.mkdirSync(storeDir, { recursive: true });
    }

    // Check if FAISS index files exist
    // FAISS saves files in a directory: faiss.index and docstore.json
    const indexFile = path.join(storePath, 'faiss.index');
    const docstoreFile = path.join(storePath, 'docstore.json');
    
    // Also check for old format (backwards compatibility)
    const oldIndexFile = `${storePath}.faiss`;
    const oldDocstoreFile = `${storePath}.docstore`;

    // Try to load existing vector store
    // Check for new format first (directory-based)

    console.log('indexFile', indexFile);
    console.log('docstoreFile', docstoreFile);
    console.log('fs.existsSync(indexFile)', fs.existsSync(indexFile));
    console.log('fs.existsSync(docstoreFile)', fs.existsSync(docstoreFile));

    if (fs.existsSync(indexFile) && fs.existsSync(docstoreFile)) {
      try {
        this.vectorStore = await FaissStore.load(storePath, this.embeddings);
        console.log('✓ Loaded existing vector store');
        this.isInitialized = true;
        return;
      } catch (error) {
        console.warn('⚠️  Failed to load existing vector store:', error);
        // Don't create empty store - it will be created when documents are added
        this.isInitialized = true;
        return;
      }
    }
    
    // Check for old format (backwards compatibility)
    if (fs.existsSync(oldIndexFile) && fs.existsSync(oldDocstoreFile)) {
      try {
        this.vectorStore = await FaissStore.load(storePath, this.embeddings);
        console.log('✓ Loaded existing vector store (old format)');
        this.isInitialized = true;
        return;
      } catch (error) {
        console.warn('⚠️  Failed to load existing vector store (old format):', error);
        this.isInitialized = true;
        return;
      }
    }

    // Don't create empty vector store - it will be created when documents are added via addDocuments
    console.log('⚠️  No vector store found. Please run: npm run ingest');
    this.isInitialized = true;
  }

  async addDocuments(documents: Document[]): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    if (documents.length === 0) {
      console.warn('No documents to add');
      return;
    }

    // Create vector store if it doesn't exist
    if (!this.vectorStore) {
      console.log('Creating new vector store from documents...');
      this.vectorStore = await FaissStore.fromDocuments(documents, this.embeddings);
      console.log(`✓ Created vector store with ${documents.length} documents`);
    } else {
      // Add to existing vector store
      await this.vectorStore.addDocuments(documents);
      console.log(`✓ Added ${documents.length} documents to vector store`);
    }

    // Save the vector store
    await this.save();
  }

  async save(): Promise<void> {
    if (this.vectorStore) {
      try {
        // Ensure directory exists before saving
        const storeDir = path.dirname(config.vectorStorePath);
        if (!fs.existsSync(storeDir)) {
          fs.mkdirSync(storeDir, { recursive: true });
        }
        
        await this.vectorStore.save(config.vectorStorePath);
        console.log(`✓ Vector store saved to: ${config.vectorStorePath}`);
      } catch (error) {
        console.error('Error saving vector store:', error);
        throw error;
      }
    }
  }

  async similaritySearch(query: string, k: number = 4): Promise<Document[]> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    if (!this.vectorStore) {
      console.warn('Vector store not initialized, returning empty results');
      return [];
    }

    try {
      // Check if vector store has been populated with documents
      // FAISS saves files in a directory: faiss.index and docstore.json
      const indexFile = path.join(config.vectorStorePath, 'faiss.index');
      const docstoreFile = path.join(config.vectorStorePath, 'docstore.json');
      
      // Also check old format
      const oldIndexFile = `${config.vectorStorePath}.faiss`;
      const oldDocstoreFile = `${config.vectorStorePath}.docstore`;
      
      const hasNewFormat = fs.existsSync(indexFile) && fs.existsSync(docstoreFile);
      const hasOldFormat = fs.existsSync(oldIndexFile) && fs.existsSync(oldDocstoreFile);
      
      if (!hasNewFormat && !hasOldFormat) {
        console.warn('Vector store has no documents. Please run: npm run ingest');
        return [];
      }

      const results = await this.vectorStore.similaritySearch(query, k);
      return results;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (errorMessage.includes('not initialised') || errorMessage.includes('not initialized')) {
        console.warn('Vector store has no documents. Please run: npm run ingest');
        return [];
      }
      console.error('Error in similarity search:', error);
      return [];
    }
  }

  async similaritySearchWithScore(query: string, k: number = 4): Promise<[Document, number][]> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    if (!this.vectorStore) {
      return [];
    }

    try {
      // Check if vector store has been populated with documents
      // FAISS saves files in a directory: faiss.index and docstore.json
      const indexFile = path.join(config.vectorStorePath, 'faiss.index');
      const docstoreFile = path.join(config.vectorStorePath, 'docstore.json');
      
      // Also check old format
      const oldIndexFile = `${config.vectorStorePath}.faiss`;
      const oldDocstoreFile = `${config.vectorStorePath}.docstore`;
      
      const hasNewFormat = fs.existsSync(indexFile) && fs.existsSync(docstoreFile);
      const hasOldFormat = fs.existsSync(oldIndexFile) && fs.existsSync(oldDocstoreFile);
      
      if (!hasNewFormat && !hasOldFormat) {
        console.warn('Vector store has no documents. Please run: npm run ingest');
        return [];
      }

      return await this.vectorStore.similaritySearchWithScore(query, k);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (errorMessage.includes('not initialised') || errorMessage.includes('not initialized')) {
        console.warn('Vector store has no documents. Please run: npm run ingest');
        return [];
      }
      console.error('Error in similarity search with score:', error);
      return [];
    }
  }

  getVectorStore(): FaissStore | null {
    return this.vectorStore;
  }
}
