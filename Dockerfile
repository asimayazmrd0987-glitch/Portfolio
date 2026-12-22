FROM node:22-alpine AS build
WORKDIR /app
COPY package.json ./
COPY src src
COPY tools/build.mjs tools/
RUN node tools/build.mjs

FROM node:22-alpine
WORKDIR /app
ENV HOST=0.0.0.0 PORT=4173
COPY --from=build /app/dist dist
COPY package.json vercel.json ./
COPY api api
COPY tools/server.mjs tools/
USER node
EXPOSE 4173
HEALTHCHECK --interval=30s --timeout=5s CMD node -e "fetch('http://127.0.0.1:4173/').then(r=>process.exit(r.ok?0:1))"
CMD ["node","tools/server.mjs"]
