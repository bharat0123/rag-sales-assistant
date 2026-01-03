import { ChatOpenAI } from '@langchain/openai';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { Document } from '@langchain/core/documents';
import { VectorStoreService } from './vectorStore';
import { config } from '../config/env';
import {
  ChatPromptTemplate,
  MessagesPlaceholder,
} from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';

export class RAGService {
  private vectorStore: VectorStoreService;
  private llm: BaseChatModel;

  constructor(vectorStore: VectorStoreService) {
    this.vectorStore = vectorStore;
    this.llm = this.createLLM();
  }

  private createLLM(): BaseChatModel {
    switch (config.llmProvider) {
      case 'gemini':
        if (!config.geminiApiKey) {
          throw new Error('GEMINI_API_KEY is required when LLM_PROVIDER is set to "gemini"');
        }
        return new ChatGoogleGenerativeAI({
          model: config.geminiModel,
          temperature: config.temperature,
          apiKey: config.geminiApiKey,
        });

      case 'openai':
      default:
        if (!config.openaiApiKey) {
          throw new Error('OPENAI_API_KEY is required when LLM_PROVIDER is set to "openai"');
        }
        return new ChatOpenAI({
          openAIApiKey: config.openaiApiKey,
          model: config.openaiModel,
          temperature: config.temperature,
        });
    }
  }

  async query(question: string, chatHistory: Array<{ role: string; content: string }> = []): Promise<string> {
    // Retrieve relevant documents
    const relevantDocs = await this.vectorStore.similaritySearch(question, 4);
    
    // Check if we have any documents
    if (relevantDocs.length === 0) {
      return 'I apologize, but I don\'t have any documents in my knowledge base yet. Please run `npm run ingest` to load documents into the system. Once documents are loaded, I\'ll be able to help answer questions about your products, pricing, and case studies.';
    }
    
    // Format context from documents
    const context = this.formatContext(relevantDocs);

    // Create prompt template
    const prompt = ChatPromptTemplate.fromMessages([
      [
        'system',
        `You are a helpful sales assistant chatbot. Your role is to help sales teams remember product details, pricing information, and case studies.

You have access to the following knowledge base:
- Product specifications
- Pricing documentation
- Case studies

Use the provided context to answer questions accurately. If the context doesn't contain enough information to answer the question, say so honestly. Always cite specific details from the context when possible.

Context from knowledge base:
{context}`,
      ],
      new MessagesPlaceholder('chat_history'),
      ['human', '{question}'],
    ]);

    // Format chat history for LangChain
    const formattedHistory = chatHistory
      .slice(-6) // Keep last 6 messages for context
      .map((msg) => {
        if (msg.role === 'user' || msg.role === 'human') {
          return ['human', msg.content];
        } else {
          return ['assistant', msg.content];
        }
      });

    // Create the chain
    const chain = prompt.pipe(this.llm).pipe(new StringOutputParser());

    // Invoke the chain
    const response = await chain.invoke({
      context: context,
      question: question,
      chat_history: formattedHistory,
    });

    return response;
  }

  private formatContext(documents: Document[]): string {
    if (documents.length === 0) {
      return 'No relevant documents found in the knowledge base.';
    }

    return documents
      .map((doc, index) => {
        const metadata = doc.metadata;
        const source = metadata.source || 'Unknown source';
        const category = metadata.category || 'General';
        
        return `[Document ${index + 1} - ${category} - ${source}]
${doc.pageContent}
---`;
      })
      .join('\n\n');
  }

  async getRelevantSources(question: string, k: number = 4): Promise<Array<{ source: string; category?: string; score?: number }>> {
    const results = await this.vectorStore.similaritySearchWithScore(question, k);
    
    return results.map(([doc, score]) => ({
      source: doc.metadata.source || 'Unknown',
      category: doc.metadata.category,
      score: score,
    }));
  }
}
