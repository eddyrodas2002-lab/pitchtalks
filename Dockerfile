# Use Node.js 25 Alpine image
FROM node:25-alpine

# Install OpenSSL and other dependencies for Prisma and Playwright
RUN apk add --no-cache openssl openssl-dev libc6-compat \
    chromium \
    nss \
    freetype \
    freetype-dev \
    harfbuzz \
    ca-certificates \
    ttf-freefont

# Install pnpm globally
RUN npm install -g pnpm

# Set working directory
WORKDIR /app

# Copy package files (if they exist)
COPY package.json* pnpm-lock.yaml* ./

# Install dependencies (if package.json exists)
RUN if [ -f package.json ]; then pnpm install; fi

# Copy Prisma schema
COPY prisma ./prisma

# Generate Prisma Client
RUN if [ -f prisma/schema.prisma ]; then npx prisma generate; fi

# Install Playwright browsers (if playwright is installed)
# Use pnpm since that's what the project uses
RUN if [ -f package.json ] && grep -q "playwright" package.json; then \
      pnpm exec playwright install chromium --with-deps || true; \
    fi

# Copy application files
COPY . .

# Expose port (adjust if needed)
EXPOSE 3000

# Start custom server with Socket.io
CMD ["pnpm", "dev"]

