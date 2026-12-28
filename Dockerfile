# The server with the built app. docs/SELF-HOSTING.md says how to run it.

# Both are built on the machine at hand, also for another architecture: no emulation is needed
FROM --platform=$BUILDPLATFORM oven/bun:1.5-slim AS bun

FROM --platform=$BUILDPLATFORM node:25-slim AS app
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /src
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
# They show in the app, with links if the repository is known
ARG VERSION=dev COMMIT COMMIT_DATE VITE_GITHUB_REPO_URL
# Counts the visits of everybody who runs the image, so the published one has none
ARG VITE_GOATCOUNTER_SITE
RUN bun run build:accounts

FROM --platform=$BUILDPLATFORM golang:1.27-alpine AS server
WORKDIR /src
COPY server/go.mod server/go.sum ./
RUN go mod download
COPY server .
ARG TARGETOS TARGETARCH VERSION=dev
RUN CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH \
    go build -trimpath -ldflags="-s -w -X main.version=$VERSION" -o /howsure . \
  && mkdir /data

FROM scratch
ARG VERSION=dev
LABEL org.opencontainers.image.version=$VERSION \
      org.opencontainers.image.source=https://github.com/omarkohl/howsure.org \
      org.opencontainers.image.description="Predictions and friendly wagers" \
      org.opencontainers.image.licenses=MIT
COPY --from=server /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/
COPY --from=app /src/dist-accounts /app
COPY --from=server /howsure /howsure
COPY --from=server --chown=65532:65532 /data /data
USER 65532:65532
VOLUME /data
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --start-interval=1s CMD ["/howsure", "health"]
ENTRYPOINT ["/howsure"]
