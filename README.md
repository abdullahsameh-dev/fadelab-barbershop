# Fade Lab - barbershop site (demo)

A demo website for a fictional barbershop, built as a portfolio piece.

- Scroll-driven 3D barber pole (three.js, self-hosted) with step-by-step story
- Product wheel shelf: illustrated product cut-outs on a rotating wheel, per-product background colour (CSS @property), curved SVG text
- English and Arabic (RTL), dark/light theme, parallax, reveal animations
- Booking form with live free slots, double-booking prevention, rate limit and honeypot
- Backend: Cloudflare Worker with a SQLite Durable Object; admin page protected by an ADMIN_PASSWORD secret
- Photos from Pexels (free licence)

Run: `npm install && npx wrangler dev`. Deploy: `npx wrangler deploy`.
Live demo: https://fadelab-demo.flowarena23.workers.dev
