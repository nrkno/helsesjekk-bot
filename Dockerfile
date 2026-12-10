FROM node:20-alpine AS build

RUN apk add --no-cache bash

WORKDIR /app

COPY package.json /app/
COPY .yarn /app/.yarn
COPY .yarnrc.yml /app/
COPY yarn.lock /app/
COPY prisma /app/prisma

ENV NODE_ENV=production
# NRK: .yarnrc.yml requires GITHUB_PACKAGES_TOKEN to be set. The real token is only mounted for
# the install, so it never ends up in a layer. Local build:
#   docker build --secret id=GITHUB_PACKAGES_TOKEN,env=GITHUB_PACKAGES_TOKEN .
ENV GITHUB_PACKAGES_TOKEN=""

RUN --mount=type=secret,id=GITHUB_PACKAGES_TOKEN,required=true \
    GITHUB_PACKAGES_TOKEN="$(cat /run/secrets/GITHUB_PACKAGES_TOKEN)" yarn workspaces focus -A --production
RUN yarn prisma:generate

FROM node:20-alpine AS runner

RUN apk add --no-cache bash

ENV NODE_ENV=production
ENV YARN_CACHE_FOLDER=/tmp/yarn-cache

WORKDIR /app

# Ensure the .next image cache directory exists (have seen ENOENT errors for images)
RUN mkdir -p /app/.next/cache/images

COPY --from=build /app/yarn.lock /app/
COPY --from=build /app/.yarnrc.yml /app/
COPY --from=build /app/.yarn /app/.yarn
COPY --from=build /app/package.json /app/
COPY --from=build /app/node_modules /app/node_modules
COPY --from=build /app/prisma /app/prisma
COPY next-logger.config.js /app/
COPY next.config.mjs /app/
COPY public /app/public/
ARG SRC_PATH=.next
COPY $SRC_PATH /app/.next

ENV NODE_ENV=production
# NRK: yarn only needs the variable to exist at runtime, it never installs anything
ENV GITHUB_PACKAGES_TOKEN=""
ENV AZURE_APP_CLIENT_ID='dummy-value'
ENV AZURE_APP_CLIENT_SECRET='dummy-value'
ENV AZURE_OPENID_CONFIG_TOKEN_ENDPOINT='dummy-value'
ENV AZURE_APP_WELL_KNOWN_URL='dummy-value'
ENV AZURE_APP_PRE_AUTHORIZED_APPS='dummy-value'

EXPOSE 3000

CMD ["yarn", "start:migrate"]
