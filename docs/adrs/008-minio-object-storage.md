# ADR-008: MinIO Object Storage for Binary Assets

**Status:** Accepted
**Date:** 2026-05-29

## Context

The application serves many image assets (product photography, community designs, impression imagery). Previously these were baked into the Web Shop Backend container and served from its filesystem, which couples large binary data to the stateless application container and does not match the Cloud-Native, S3-style storage model from the lecture (which lists MinIO in the reference stack).

## Decision

All image assets are stored in **MinIO**, an S3-compatible object store, in the bucket `ascent-assets`. On startup the Web Shop Backend idempotently uploads the bundled seed images (`public/images/**`) into the bucket. At request time, every `<img src="/images/...">` is served by an `/images/*` route that streams the object out of MinIO; the bundled files remain only as the seed source and a fallback.

## Rationale

- **Decoupling:** Binary assets are separated from the application container's lifecycle, so the container stays stateless and disposable.
- **Cloud-Native fit:** MinIO speaks the S3 API, so production can use Amazon S3 with no code change (see DDR-002).
- **Lecture stack:** MinIO is part of the prescribed backing-service technologies.

## Consequences

- MinIO is started as its own container with a persistent volume; the Web Shop Backend waits for it on startup and falls back to bundled images if it is temporarily unavailable.
- Image delivery now flows through the backend (`/images/*`) rather than pure static serving; caching headers are set on the streamed responses.

## Alternatives Considered

- **Static files in the container (original):** Simplest, but stateful and not aligned with the Cloud-Native storage model; rejected.
- **Serving directly from MinIO to the browser via presigned URLs:** Viable, but proxying through the backend keeps a single public entry point and avoids exposing MinIO publicly in the local setup.
