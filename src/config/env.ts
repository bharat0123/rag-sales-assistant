import dotenv from 'dotenv';

dotenv.config();

export type LLMProvider = 'openai' | 'gemini';
export type EmbeddingProvider = 'openai' | 'gemini';

export const config = {
  // LLM Provider Configuration
  llmProvider: (process.env.LLM_PROVIDER || 'openai').toLowerCase() as LLMProvider,
  embeddingProvider: (process.env.EMBEDDING_PROVIDER || process.env.LLM_PROVIDER || 'openai').toLowerCase() as EmbeddingProvider,
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  
  // Server Configuration
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Vector Store Configuration
  vectorStorePath: process.env.VECTOR_STORE_PATH || './data/vectorstore',
  documentsPath: process.env.DOCUMENTS_PATH || './data/documents',
  
  // Model Configuration
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-pro',
  geminiEmbeddingModel: process.env.GEMINI_EMBEDDING_MODEL || 'text-embedding-004',
  temperature: parseFloat(process.env.TEMPERATURE || '0.7'),
};

// Validation
if (config.llmProvider === 'openai' && !config.openaiApiKey) {
  console.warn('Warning: OPENAI_API_KEY is not set but LLM_PROVIDER is set to "openai".');
}

if (config.llmProvider === 'gemini' && !config.geminiApiKey) {
  console.warn('Warning: GEMINI_API_KEY is not set but LLM_PROVIDER is set to "gemini".');
}

if (!['openai', 'gemini'].includes(config.llmProvider)) {
  console.warn(`Warning: Invalid LLM_PROVIDER "${config.llmProvider}". Defaulting to "openai".`);
  config.llmProvider = 'openai';
}

if (config.embeddingProvider === 'openai' && !config.openaiApiKey) {
  console.warn('Warning: OPENAI_API_KEY is not set but EMBEDDING_PROVIDER is set to "openai".');
}

if (config.embeddingProvider === 'gemini' && !config.geminiApiKey) {
  console.warn('Warning: GEMINI_API_KEY is not set but EMBEDDING_PROVIDER is set to "gemini".');
}

if (!['openai', 'gemini'].includes(config.embeddingProvider)) {
  console.warn(`Warning: Invalid EMBEDDING_PROVIDER "${config.embeddingProvider}". Defaulting to "openai".`);
  config.embeddingProvider = 'openai';
}
