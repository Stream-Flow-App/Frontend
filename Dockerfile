# The website and the door to the API. The Backend repository holds the start file that runs everything.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
COPY . .
COPY docker/genres ./public/genres
# The API has the same address as the page
ENV VITE_API_BASE_URL="" VITE_OWN_PICTURES=1
RUN npm run build

FROM caddy:2-alpine
LABEL org.opencontainers.image.title="Streamflow: the website and the door to the API" org.opencontainers.image.source="https://github.com/Stream-Flow-App/Frontend" org.opencontainers.image.licenses="LicenseRef-All-Rights-Reserved"
RUN apk upgrade --no-cache
COPY docker/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
HEALTHCHECK --interval=5s CMD ["wget", "-qO-", "http://127.0.0.1/health"]
