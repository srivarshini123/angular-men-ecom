# Ecommerse (Spring Boot + MySQL)

## Local setup (Windows / PowerShell)

1. Ensure MySQL is running on `localhost:3306`.
2. Create a MySQL user (or use an existing one) that can create/use the `ecommerse` database.
3. Set environment variables (recommended):

```powershell
$env:MYSQL_USER="root"
$env:MYSQL_PASSWORD="your_mysql_password"
```

4. Run the app:

```powershell
./mvnw -DskipTests spring-boot:run
```

## Database migrations

Flyway migrations live in:

- `src/main/resources/db/migration/`

On app startup, Flyway applies migrations automatically.

## Angular frontend

The static HTML/CSS/JS pages have been migrated to an Angular SPA in the `frontend/` folder. The Spring Boot API and database layer are unchanged.

### Prerequisites

- Node.js 18+ and npm
- Spring Boot backend running on port **9090**

### Development (hot reload)

```powershell
cd frontend
npm install
ng serve
```

Open `http://localhost:4200`. API calls are proxied to the backend via `proxy.conf.json` (configured in `angular.json`).

### Production (served by Spring Boot)

```powershell
cd frontend
npm install
npm run build
cd ..
./mvnw -DskipTests spring-boot:run
```

The build writes to `src/main/resources/static` (keeping existing `/css` and `/js/tailwind-config.js`). Visit `http://localhost:9090`.

### Route mapping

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

