# Сборка из корня монорепо: docker compose up --build
FROM node:24-alpine
WORKDIR /repo
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
RUN npm ci
COPY apps/web apps/web
COPY content content
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "start"]
