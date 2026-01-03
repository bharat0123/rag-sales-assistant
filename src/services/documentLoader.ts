import * as fs from 'fs';
import * as path from 'path';
import { Document } from '@langchain/core/documents';
import pdf from 'pdf-parse';
import mammoth from 'mammoth';
import { config } from '../config/env';

export class DocumentLoaderService {
  private documentsPath: string;

  constructor() {
    this.documentsPath = config.documentsPath;
    // Create documents directory if it doesn't exist
    if (!fs.existsSync(this.documentsPath)) {
      fs.mkdirSync(this.documentsPath, { recursive: true });
    }
  }

  async loadDocuments(): Promise<Document[]> {
    const documents: Document[] = [];
    const files = this.getAllFiles(this.documentsPath);

    for (const filePath of files) {
      try {
        const fileDocs = await this.loadFile(filePath);
        documents.push(...fileDocs);
      } catch (error) {
        console.error(`Error loading file ${filePath}:`, error);
      }
    }

    return documents;
  }

  private getAllFiles(dirPath: string, arrayOfFiles: string[] = []): string[] {
    if (!fs.existsSync(dirPath)) {
      return arrayOfFiles;
    }

    const files = fs.readdirSync(dirPath);

    files.forEach((file) => {
      const filePath = path.join(dirPath, file);
      if (fs.statSync(filePath).isDirectory()) {
        arrayOfFiles = this.getAllFiles(filePath, arrayOfFiles);
      } else {
        arrayOfFiles.push(filePath);
      }
    });

    return arrayOfFiles;
  }

  private async loadFile(filePath: string): Promise<Document[]> {
    const ext = path.extname(filePath).toLowerCase();
    const fileName = path.basename(filePath);
    const relativePath = path.relative(this.documentsPath, filePath);
    
    let content: string;
    let metadata: Record<string, any> = {
      source: relativePath,
      fileName: fileName,
      fileType: ext,
    };

    // Determine document category based on directory structure
    const pathParts = relativePath.split(path.sep);
    if (pathParts.length > 1) {
      metadata.category = pathParts[0]; // e.g., 'product-specs', 'pricing', 'case-studies'
    }

    switch (ext) {
      case '.pdf':
        const pdfBuffer = fs.readFileSync(filePath);
        const pdfData = await pdf(pdfBuffer);
        content = pdfData.text;
        metadata.pageCount = pdfData.numpages;
        break;

      case '.docx':
        const docxBuffer = fs.readFileSync(filePath);
        const docxResult = await mammoth.extractRawText({ buffer: docxBuffer });
        content = docxResult.value;
        break;

      case '.txt':
      case '.md':
        content = fs.readFileSync(filePath, 'utf-8');
        break;

      default:
        // Try to read as text for other file types
        content = fs.readFileSync(filePath, 'utf-8');
    }

    // Split large documents into chunks
    const chunks = this.splitIntoChunks(content, 1000, 200);
    
    return chunks.map((chunk, index) => {
      return new Document({
        pageContent: chunk,
        metadata: {
          ...metadata,
          chunkIndex: index,
          totalChunks: chunks.length,
        },
      });
    });
  }

  private splitIntoChunks(text: string, chunkSize: number, overlap: number): string[] {
    const chunks: string[] = [];
    let start = 0;

    while (start < text.length) {
      const end = Math.min(start + chunkSize, text.length);
      let chunk = text.slice(start, end);

      // Try to break at sentence boundaries
      if (end < text.length) {
        const lastPeriod = chunk.lastIndexOf('.');
        const lastNewline = chunk.lastIndexOf('\n');
        const breakPoint = Math.max(lastPeriod, lastNewline);
        
        if (breakPoint > chunkSize * 0.5) {
          chunk = chunk.slice(0, breakPoint + 1);
          start += breakPoint + 1 - overlap;
        } else {
          start += chunkSize - overlap;
        }
      } else {
        start = text.length;
      }

      chunks.push(chunk.trim());
    }

    return chunks.filter(chunk => chunk.length > 0);
  }

  getDocumentsPath(): string {
    return this.documentsPath;
  }
}
