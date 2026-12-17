# syntax=docker/dockerfile:1

# ---- Build web statis (Next.js export + Pagefind) ----
FROM node:22-bookworm AS build
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY web/package.json web/package-lock.json ./web/
RUN cd web && npm ci
COPY schema ./schema
COPY pipeline ./pipeline
COPY data ./data
COPY kodifikasi ./kodifikasi
RUN npx tsx pipeline/validate.ts
COPY web ./web
ARG NEXT_PUBLIC_REPO_URL=https://github.com/DigitaLink-ID/fatwa
ENV NEXT_PUBLIC_REPO_URL=$NEXT_PUBLIC_REPO_URL
# Alamat produksi (mis. https://kodifikasi-fatwa.pages.dev): canonical, Open Graph, JSON-LD, sitemap.xml.
ARG NEXT_PUBLIC_SITE_URL=
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
RUN cd web && npm run build

# ---- Serve ----
FROM nginx:1.27-alpine AS web
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/web/out /usr/share/nginx/html
EXPOSE 8080
