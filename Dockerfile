# Use Node.js 25 Alpine image
FROM node:25-alpine

# Install OpenSSL and other dependencies for Prisma
RUN apk add --no-cache openssl openssl-dev libc6-compat \
    ca-certificates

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


# Copy application files
COPY . .

# Expose port (adjust if needed)
EXPOSE 3000

# Start custom server with Socket.io
CMD ["pnpm", "dev"]

