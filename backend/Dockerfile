# Node 20 LTS
FROM node:20-alpine

WORKDIR /app

# Install deps first (better layer cache)
COPY package.json package-lock.json* .npmrc* ./
RUN npm install --omit=dev

# Copy source
COPY src ./src
COPY .env.example ./

ENV NODE_ENV=production
EXPOSE 4000
CMD ["node", "src/server.js"]
