import { Router, Request, Response } from 'express';
import { RAGService } from '../services/ragService';

const router = Router();

interface ChatRequest {
  message: string;
  chatHistory?: Array<{ role: string; content: string }>;
}

interface ChatResponse {
  response: string;
  sources?: Array<{ source: string; category?: string; score?: number }>;
}

export function createChatRouter(ragService: RAGService): Router {
  router.post('/chat', async (req: Request<{}, ChatResponse, ChatRequest>, res: Response<ChatResponse>) => {
    try {
      const { message, chatHistory = [] } = req.body;

      if (!message || typeof message !== 'string' || message.trim().length === 0) {
        return res.status(400).json({
          response: 'Please provide a valid message.',
        });
      }

      // Get response from RAG service
      const response = await ragService.query(message, chatHistory);

      // Optionally get relevant sources
      const sources = await ragService.getRelevantSources(message);

      res.json({
        response,
        sources,
      });
    } catch (error) {
      console.error('Error in chat endpoint:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Error details:', errorMessage);
      console.error('Stack trace:', error instanceof Error ? error.stack : 'No stack trace');
      res.status(500).json({
        response: `Sorry, I encountered an error: ${errorMessage}. Please make sure documents are ingested by running 'npm run ingest'.`,
      });
    }
  });

  router.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'rag-sales-assistant' });
  });

  return router;
}
