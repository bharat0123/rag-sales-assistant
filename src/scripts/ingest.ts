import { VectorStoreService } from '../services/vectorStore';
import { DocumentLoaderService } from '../services/documentLoader';
import { config } from '../config/env';

async function ingestDocuments() {
  console.log('📥 Starting document ingestion...\n');

  try {
    // Initialize services
    const vectorStore = new VectorStoreService();
    const documentLoader = new DocumentLoaderService();

    // Initialize vector store
    await vectorStore.initialize();
    console.log('✓ Vector store initialized\n');

    // Load documents
    console.log(`📂 Loading documents from: ${config.documentsPath}`);
    const documents = await documentLoader.loadDocuments();
    console.log(`✓ Found ${documents.length} document chunks\n`);

    if (documents.length === 0) {
      console.warn('⚠️  No documents found!');
      console.log(`\nPlease add documents to: ${config.documentsPath}`);
      console.log('Supported formats: .pdf, .docx, .txt, .md');
      console.log('\nRecommended directory structure:');
      console.log('  data/documents/');
      console.log('    product-specs/');
      console.log('    pricing/');
      console.log('    case-studies/');
      process.exit(0);
    }

    // Add documents to vector store
    console.log('🔄 Adding documents to vector store...');
    await vectorStore.addDocuments(documents);
    console.log('✓ Documents added successfully\n');

    // Save vector store
    console.log('💾 Saving vector store...');
    await vectorStore.save();
    console.log('✓ Vector store saved\n');

    console.log('✅ Document ingestion completed successfully!');
  } catch (error) {
    console.error('❌ Error during ingestion:', error);
    process.exit(1);
  }
}

ingestDocuments();

