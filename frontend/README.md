# Atelier Angular Frontend

This folder contains the Angular SPA that replaces the original static HTML/CSS/JS frontend. The Spring Boot backend is unchanged except for SPA routing support in `HomeController` and `SecurityConfig`.

## Prerequisites

- Node.js 18+ and npm
- Spring Boot backend running on port **9090**

## Development

```bash
cd frontend
npm install
ng serve
```

Open `http://localhost:4200`. API calls are proxied to `http://localhost:9090` via `proxy.conf.json` (configured in `angular.json`).

`npm start` is an alias for `ng serve`.

## Production build (served by Spring Boot)

```bash
cd frontend
npm install
npm run build
```

The build output is written to `../src/main/resources/static`, preserving existing `/css` and `/js/tailwind-config.js` assets. Start the backend:

```bash
mvn spring-boot:run
```

Visit `http://localhost:9090`.

## Routes

| Old page | Angular route |
|----------|---------------|
| landing.html | /landing |
| index.html | /shop |
| product-details.html?id=1 | /product/1 |
| cart.html | /cart |
| checkout.html | /checkout |
| orders.html | /orders |
| login.html | /login |
| register.html | /register |
| admin-dashboard.html | /admin |

Legacy `.html` URLs redirect automatically via `HomeController`.

## Structure

- `src/app/core/` — API, auth, cart, toast services; guards; models
- `src/app/shared/` — navbar, toast stack
- `src/app/pages/` — one component per former HTML page

Existing styles (`style.css`, `ui.css`) and Tailwind CDN config are reused unchanged.
