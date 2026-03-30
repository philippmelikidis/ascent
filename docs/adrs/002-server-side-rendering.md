# ADR-002: Exclusive Server-Side Rendering

**Status:** Accepted  
**Date:** 2024-12-01

## Context

The web shop needs to display product information, shopping cart state, and static content pages. The assignment mandates that the Web Shop Backend implements server-side rendering (SSR) with minimal client-side JavaScript.

## Decision

All page content is rendered on the server using Express and EJS templates. The browser receives fully-rendered HTML. The only client-side JavaScript is a theme toggle script (~25 lines).

## Rationale

- **Simplicity:** No client-side framework (React, Vue, etc.) means no build pipeline, no hydration, no state synchronisation between client and server.
- **SEO and accessibility:** Fully-rendered HTML is immediately parsable by search engines and screen readers without JavaScript execution.
- **Performance:** Pages load with a single request-response cycle. No additional API calls from the browser.
- **Academic clarity:** The SSR approach makes the request flow easy to explain and trace through the architecture.

## Consequences

- User interactions that modify state (add to cart, update quantity, remove item) require full page reloads via form POST + redirect.
- There is no optimistic UI or real-time update capability.
- The user experience is slightly less dynamic compared to a single-page application, but this is acceptable for a catalogue-style store.

## Alternatives Considered

- **React/Next.js:** Powerful but introduces significant complexity (client bundle, hydration, state management) that the assignment does not require.
- **HTMX:** A lightweight middle ground, but adds a dependency and blurs the SSR boundary for academic explanation.
