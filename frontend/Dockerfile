FROM node:18

WORKDIR /app

# Solo copia package.json primero para aprovechar la cache de Docker
COPY package*.json ./

# Instala dependencias
RUN npm install

# Copia el resto del código
COPY . .

EXPOSE 3000

CMD ["npm", "start"]
