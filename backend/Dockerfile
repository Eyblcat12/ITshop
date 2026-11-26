FROM node:20-alpine
WORKDIR /app

# Cài thư viện trước để tận dụng cache của Docker
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .
RUN mkdir -p uploads

ENV NODE_ENV=production
EXPOSE 5000
CMD ["node", "src/server.js"]
