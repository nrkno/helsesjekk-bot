FROM gcr.io/distroless/nodejs24-debian13@sha256:03980f6fd2a3245fa06e371c36fd33528ebbc676a1d0f84e3e21d95cd291b807

WORKDIR /app

# Next.js app
COPY next-logger.config.cjs /app/
COPY .next/standalone /app/
# NRK: Upstream serves static assets from a CDN, we serve them from the app
COPY .next/static /app/.next/static
COPY public /app/public/
# NRK: Make sure the image cache dir exists, have seen ENOENT errors for images. WORKDIR creates it, there is no shell.
WORKDIR /app/.next/cache/images
WORKDIR /app

# Drizzle migrations
COPY drizzle /app/drizzle

ENV NODE_ENV=production
# NRK: server.js binds to $HOSTNAME, which kubernetes sets to the pod name. Listen on all interfaces like `next start` did.
ENV HOSTNAME=0.0.0.0

EXPOSE 3000

CMD ["server.js"]
