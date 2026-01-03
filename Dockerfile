FROM node:20-alpine

# Set working directory
WORKDIR /app

# Install system dependencies for building native modules (FAISS requires these)
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    git \
    cmake \
    openblas-dev

# Copy package files
COPY package*.json ./

# Install dependencies (including dev dependencies for building)
RUN npm ci

# Copy source code and public assets
COPY . .
COPY public ./public

# Build TypeScript
RUN npm run build

# Remove dev dependencies after build
RUN npm prune --production

# Create data directories
RUN mkdir -p data/documents data/vectorstore

# Expose port
EXPOSE 3000

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/api/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start the application
CMD ["npm", "start"]
