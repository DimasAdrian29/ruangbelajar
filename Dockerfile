# Gunakan Node.js versi ringan dan stabil untuk production
FROM node:18-alpine

# Set folder kerja di dalam container
WORKDIR /app

# Copy package.json dan package-lock.json lebih dulu
COPY package*.json ./

# Install dependencies (hanya untuk production)
RUN npm install --production

# Copy semua sisa file proyek (termasuk backend, frontend, scripts, sql)
COPY . .

# Ekspos port default aplikasi di dalam container
EXPOSE 3000

# Perintah untuk menjalankan aplikasi
CMD ["npm", "start"]