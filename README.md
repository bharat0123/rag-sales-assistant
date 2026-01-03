# RAG Sales Assistant

A RAG (Retrieval-Augmented Generation) powered sales assistant chatbot that helps sales teams remember product details, pricing information, and case studies.

## Features

- 🤖 **Intelligent Chatbot**: Powered by LangChain with support for OpenAI GPT-4 and Google Gemini
- 📚 **Knowledge Base**: Trained on product specs, pricing docs, and case studies
- 🔍 **Semantic Search**: Uses vector embeddings for accurate document retrieval
- 💬 **Conversational**: Maintains chat history for context-aware responses
- 🔄 **Multi-Provider**: Switch between OpenAI and Gemini via environment variables
- 🎨 **Modern Web UI**: Beautiful, responsive chat interface
- 🐳 **Docker Support**: Easy deployment with Docker

## Tech Stack

- **TypeScript**: Type-safe development
- **Express**: Web server framework
- **LangChain**: RAG framework
- **OpenAI/Gemini**: LLM providers (configurable)
- **OpenAI/Gemini**: Embedding providers (configurable, independent from LLM)
- **FAISS**: Vector store for similarity search
- **PDF/DOCX Support**: Loads documents from various formats

## Prerequisites

- Node.js 20+ 
- npm or yarn
- OpenAI API key (if using OpenAI for LLM or embeddings)
- Google Gemini API key (if using Gemini for LLM or embeddings)

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` file in the root directory:

**For OpenAI (LLM and Embeddings):**
```env
LLM_PROVIDER=openai
EMBEDDING_PROVIDER=openai
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4-turbo-preview
PORT=3000
NODE_ENV=development
VECTOR_STORE_PATH=./data/vectorstore
DOCUMENTS_PATH=./data/documents
TEMPERATURE=0.7
```

**For Google Gemini (LLM and Embeddings):**
```env
LLM_PROVIDER=gemini
EMBEDDING_PROVIDER=gemini
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-pro
GEMINI_EMBEDDING_MODEL=text-embedding-004
PORT=3000
NODE_ENV=development
VECTOR_STORE_PATH=./data/vectorstore
DOCUMENTS_PATH=./data/documents
TEMPERATURE=0.7
```

**Mixed Configuration (e.g., Gemini LLM + OpenAI Embeddings):**
```env
LLM_PROVIDER=gemini
EMBEDDING_PROVIDER=openai
GEMINI_API_KEY=your_gemini_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
GEMINI_MODEL=gemini-pro
OPENAI_MODEL=gpt-4-turbo-preview
PORT=3000
NODE_ENV=development
VECTOR_STORE_PATH=./data/vectorstore
DOCUMENTS_PATH=./data/documents
TEMPERATURE=0.7
```

**Environment Variables:**
- `LLM_PROVIDER`: Choose `openai` or `gemini` for the language model (default: `openai`)
- `EMBEDDING_PROVIDER`: Choose `openai` or `gemini` for embeddings (default: same as `LLM_PROVIDER`)
- `OPENAI_API_KEY`: Required if using OpenAI for LLM or embeddings
- `GEMINI_API_KEY`: Required if using Gemini for LLM or embeddings
- `OPENAI_MODEL`: OpenAI model name (default: `gpt-4-turbo-preview`)
- `GEMINI_MODEL`: Gemini model name (default: `gemini-pro`)
- `GEMINI_EMBEDDING_MODEL`: Gemini embedding model (default: `text-embedding-004`)
- `TEMPERATURE`: LLM temperature (default: `0.7`)
- `PORT`: Server port (default: `3000`)
- `VECTOR_STORE_PATH`: Path to store vector database
- `DOCUMENTS_PATH`: Path to documents directory

### 3. Add Documents

Organize your documents in the following structure:

```
data/documents/
  product-specs/
    product-1.pdf
    product-2.docx
  pricing/
    pricing-guide.pdf
    price-list.txt
  case-studies/
    case-study-1.pdf
    success-story-2.docx
```

Supported formats:
- PDF (`.pdf`)
- Word documents (`.docx`)
- Text files (`.txt`)
- Markdown (`.md`)

### 4. Ingest Documents

Build the vector store by ingesting your documents:

```bash
npm run ingest
```

This will:
- Load all documents from `data/documents/`
- Split them into chunks
- Generate embeddings
- Store them in the vector database

### 5. Start the Server

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm run build
npm start
```

The server will start on `http://localhost:3000`

**Access the Web Interface:**
Open your browser and navigate to `http://localhost:3000` to use the chat interface.

## Web Interface

The application includes a modern web-based chat interface. Simply start the server and open `http://localhost:3000` in your browser.

**Features:**
- Real-time chat interface
- Message history
- Source citations
- Responsive design (works on mobile and desktop)
- Loading indicators
- Error handling

## API Endpoints

### Web Interface
```
GET /
```
Serves the chat interface.

### Health Check
```
GET /api/health
```

### Chat
```
POST /api/chat
Content-Type: application/json

{
  "message": "What are the key features of product X?",
  "chatHistory": [
    {
      "role": "user",
      "content": "Previous question"
    },
    {
      "role": "assistant",
      "content": "Previous answer"
    }
  ]
}
```

Response:
```json
{
  "response": "Product X includes features A, B, and C...",
  "sources": [
    {
      "source": "product-specs/product-x.pdf",
      "category": "product-specs",
      "score": 0.85
    }
  ]
}
```

## Docker Deployment

### Build and Run

```bash
# Build the image
docker build -t rag-sales-assistant .

# Run the container
docker run -p 3000:3000 \
  -e OPENAI_API_KEY=your_key_here \
  -v $(pwd)/data:/app/data \
  rag-sales-assistant
```

### Using Docker Compose

```bash
# Set your OpenAI API key
export OPENAI_API_KEY=your_key_here

# Start the service
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the service
docker-compose down
```

## Usage

### Web Interface (Recommended)
1. Start the server: `npm run dev`
2. Open `http://localhost:3000` in your browser
3. Start chatting!

### API Usage
```bash
# Chat with the assistant via API
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What is the pricing for the enterprise plan?"
  }'
```

## Project Structure

```
rag-sales-assistant/
├── src/
│   ├── config/
│   │   └── env.ts              # Environment configuration
│   ├── services/
│   │   ├── vectorStore.ts      # Vector store management
│   │   ├── documentLoader.ts   # Document loading and chunking
│   │   └── ragService.ts       # RAG query processing
│   ├── routes/
│   │   └── chat.ts             # Chat API routes
│   ├── scripts/
│   │   └── ingest.ts           # Document ingestion script
│   └── index.ts                # Express server
├── data/
│   ├── documents/              # Your documents go here
│   └── vectorstore/            # Generated vector store
├── dist/                       # Compiled JavaScript
├── Dockerfile
├── docker-compose.yml
├── package.json
├── tsconfig.json
└── README.md
```

## Development

### Scripts

- `npm run build` - Compile TypeScript
- `npm run dev` - Start development server with hot reload
- `npm start` - Start production server
- `npm run ingest` - Ingest documents into vector store

### Adding New Documents

1. Add your documents to `data/documents/` (organized by category)
2. Run `npm run ingest` to update the vector store
3. The new documents will be available immediately

## Troubleshooting

### Vector Store Not Found
If you see errors about the vector store, run the ingestion script:
```bash
npm run ingest
```

### OpenAI API Errors
- Verify your API key is correct in `.env`
- Check your OpenAI account has sufficient credits
- Ensure you have access to the GPT-4 API

### Document Loading Issues
- Ensure documents are in supported formats (PDF, DOCX, TXT, MD)
- Check file permissions
- Verify the documents path is correct

## License

ISC
