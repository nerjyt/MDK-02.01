FROM node:20-alpine AS build

WORKDIR /usr/src/app

COPY package.json tsconfig.json vite.config.ts index.html ./
COPY src ./src

RUN npm install
RUN npm run build

FROM nginx:alpine

COPY --from=build /usr/src/app/dist /usr/share/nginx/html

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
