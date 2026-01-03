#!/bin/bash

# Script to check if vector store exists
# Usage: ./scripts/check-vectorstore.sh

VECTOR_STORE_PATH="./data/vectorstore"
INDEX_FILE="${VECTOR_STORE_PATH}.faiss"
DOCSTORE_FILE="${VECTOR_STORE_PATH}.docstore"

echo "🔍 Checking vector store status..."
echo ""

# Check if directory exists
if [ -d "$(dirname "$VECTOR_STORE_PATH")" ]; then
    echo "✓ Vector store directory exists: $(dirname "$VECTOR_STORE_PATH")"
else
    echo "✗ Vector store directory does not exist"
fi

echo ""

# Check for index file
if [ -f "$INDEX_FILE" ]; then
    SIZE=$(du -h "$INDEX_FILE" | cut -f1)
    echo "✓ FAISS index file exists: $INDEX_FILE ($SIZE)"
else
    echo "✗ FAISS index file not found: $INDEX_FILE"
fi

# Check for docstore file
if [ -f "$DOCSTORE_FILE" ]; then
    SIZE=$(du -h "$DOCSTORE_FILE" | cut -f1)
    echo "✓ Docstore file exists: $DOCSTORE_FILE ($SIZE)"
else
    echo "✗ Docstore file not found: $DOCSTORE_FILE"
fi

echo ""

# Overall status
if [ -f "$INDEX_FILE" ] && [ -f "$DOCSTORE_FILE" ]; then
    echo "✅ Vector store is ready!"
    echo ""
    echo "You can now use the chat interface."
else
    echo "⚠️  Vector store is not ready."
    echo ""
    echo "To create the vector store, run:"
    echo "  npm run ingest"
fi

