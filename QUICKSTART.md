# Quick Start Guide

Get your RAG Sales Assistant up and running in 5 minutes!

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set Up Environment

Create a `.env` file:

```bash
cp .env.example .env
```

Edit `.env` and configure your LLM provider:

**Option 1: Using OpenAI (LLM and Embeddings)**
```env
LLM_PROVIDER=openai
EMBEDDING_PROVIDER=openai
OPENAI_API_KEY=sk-your-key-here
PORT=3000
```

**Option 2: Using Google Gemini (LLM and Embeddings)**
```env
LLM_PROVIDER=gemini
EMBEDDING_PROVIDER=gemini
GEMINI_API_KEY=your-gemini-key-here
PORT=3000
```

**Option 3: Mixed (e.g., Gemini LLM + OpenAI Embeddings)**
```env
LLM_PROVIDER=gemini
EMBEDDING_PROVIDER=openai
GEMINI_API_KEY=your-gemini-key-here
OPENAI_API_KEY=sk-your-key-here
PORT=3000
```

**Note:** 
- `EMBEDDING_PROVIDER` defaults to the same value as `LLM_PROVIDER` if not specified
- You can mix and match LLM and embedding providers independently

## Step 3: Add Your Documents

Place your documents in the `data/documents/` folder:

```bash
mkdir -p data/documents/{product-specs,pricing,case-studies}
```

Add your files:
- `data/documents/product-specs/` - Product specification documents
- `data/documents/pricing/` - Pricing documentation
- `data/documents/case-studies/` - Case study documents

Supported formats: `.pdf`, `.docx`, `.txt`, `.md`

## Step 4: Ingest Documents

Build the knowledge base:

```bash
npm run ingest
```

This will:
- Load all documents
- Create embeddings
- Build the vector store

## Step 5: Start the Server

```bash
npm run dev
```

The server will start on `http://localhost:3000`

## Step 6: Test the API

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What are the key features of our product?"
  }'
```

## Example Response

```json
{
  "response": "Based on our product specifications, the key features include...",
  "sources": [
    {
      "source": "product-specs/product-x.pdf",
      "category": "product-specs",
      "score": 0.92
    }
  ]
}
```

## Docker Quick Start

```bash
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

## Troubleshooting

**"No documents found" error:**
- Make sure you've added documents to `data/documents/`
- Run `npm run ingest` again

**API errors:**
- **OpenAI**: Verify your API key is correct, check account credits, ensure GPT-4 access
- **Gemini**: Verify your API key is correct, check Google Cloud project billing
- **Embeddings**: OpenAI API key is always required (even with Gemini LLM)

**FAISS build errors:**
- On Linux/Mac: Should work out of the box
- On Windows: May need Visual Studio Build Tools
- Docker: Should work automatically

## Next Steps

- Add more documents to improve knowledge base
- Customize the prompt in `src/services/ragService.ts`
- Adjust chunk size in `src/services/documentLoader.ts`
- Deploy to production using Docker
