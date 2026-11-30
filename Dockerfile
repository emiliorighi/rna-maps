# syntax=docker/dockerfile:1

# 1. GENCODE annotation: download, verify md5, sort + bgzip + tabix (too large to commit).
FROM python:3.12-slim AS gencode
WORKDIR /w
RUN pip install --no-cache-dir pysam
COPY scripts/fetch-gencode.py scripts/
RUN python3 scripts/fetch-gencode.py 24 50

# 2. Static export, served under /rna-maps, bigWigs read through the nginx proxy below.
FROM node:22-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
COPY --from=gencode /w/public/annotations public/annotations
ENV STATIC_EXPORT=true \
    BASE_PATH=/rna-maps \
    NEXT_PUBLIC_BW_BASE=/rna-maps/api/bw
RUN npx next build

# 3. nginx: static site + CORS-free bigWig proxy.
FROM nginx:1.27-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY deploy/10-resolver.sh /docker-entrypoint.d/10-resolver.sh
RUN chmod +x /docker-entrypoint.d/10-resolver.sh
COPY --from=build /app/out /usr/share/nginx/html/rna-maps
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/rna-maps/healthz || exit 1
