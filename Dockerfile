# HCC MERN starter: one container (Express serves the API and the built React app). Coolify builds this file.
FROM node:22-alpine AS build
WORKDIR /app
COPY client/package*.json client/
RUN npm --prefix client install
COPY client client
RUN npm --prefix client run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY package*.json ./
RUN npm install --omit=dev
COPY server server
COPY --from=build /app/client/dist client/dist
EXPOSE 3000
USER node
CMD ["node", "server/index.js"]
