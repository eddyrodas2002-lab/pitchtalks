#!/bin/sh
# Script to run migrations with direct connection
# Usage: Temporarily set DIRECT_DATABASE_URL in .env, then run this

echo "Running migration with direct connection..."
npx prisma migrate dev --name init --skip-generate


