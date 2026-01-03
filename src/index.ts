import express from 'express';
import cors from 'cors';
import path from 'path';
import { config } from './config/env';
import { VectorStoreService } from './services/vectorStore';
import { RAGService } from './services/ragService';
import { createChatRouter } from './routes/chat';

const app = express();

// Middleware
// CORS configuration - allow all origins for development
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Handle preflight requests
app.options('*', cors());

app.use(express.json());

// Initialize services
const vectorStore = new VectorStoreService();
const ragService = new RAGService(vectorStore);

// Initialize vector store
vectorStore.initialize().catch((error) => {
  console.error('Failed to initialize vector store:', error);
  process.exit(1);
});

// API Routes - must be before static file serving
app.use('/api', createChatRouter(ragService));

// Serve static files from public directory (after API routes)
app.use(express.static(path.join(__dirname, '../public')));

// Serve frontend for all other routes (SPA fallback)
app.get('*', (req, res) => {
  // Don't serve HTML for API routes
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'Not found' });
  }
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Start server
const PORT = config.port;

app.listen(PORT, () => {
  console.log(`🚀 RAG Sales Assistant server running on port ${PORT}`);
  console.log(`🤖 LLM Provider: ${config.llmProvider.toUpperCase()}`);
  console.log(`🔍 Embedding Provider: ${config.embeddingProvider.toUpperCase()}`);
  console.log(`📚 Documents path: ${config.documentsPath}`);
  console.log(`💾 Vector store path: ${config.vectorStorePath}`);
  console.log(`\nTo ingest documents, run: npm run ingest`);
});
