FROM node:alpine AS build
WORKDIR /app
COPY . /app/
RUN npm install
CMD ["npm","run","dev","--","--host"]
