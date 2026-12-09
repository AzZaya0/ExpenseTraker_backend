# Expense Tracker (React + Laravel + Microsoft Azure)

A cloud-hosted expense tracker. Users register, log expenses by category, set a monthly budget, see charts of their spending and export their data to CSV.

The app is split into two separate projects:

| Folder | What it is | Stack |
|---|---|---|
| [`server/`](server) | JSON REST API | Laravel 12 (PHP) · Laravel Sanctum (token auth) · SQLite locally / MySQL on Azure |
| [`client/`](client) | Single-page web app | React 19 · Vite · React Router · MUI (Material UI) · MUI X Charts |

The client talks to the server only over HTTP (`/api/...`), sending a Bearer token with each request.

API data is cached with [TanStack Query](https://tanstack.com/query) (`client/src/queryClient.js`, `client/src/queries.js`). The first visit to a page shows skeletons. After that, cached data shows instantly while the API is called again in the background, and only the parts that changed are replaced. The cache is saved to `localStorage`, so a page reload is instant too, and it is cleared on logout. Adding, editing or deleting data marks the affected cache entries as out of date.

## Features

- Register, log in and log out (passwords hashed, login rate-limited to 5 attempts a minute)
- Add, edit, delete expenses (title, amount, date, category, notes)
- Default categories for every new user, and custom categories you can add, rename or delete (each gets an icon and colour)
- Monthly budget with a progress bar, plus warnings at 80% and when you go over
- Dashboard: monthly total, doughnut chart by category, bar chart of the last 6 months
- Filter expenses by month, category or search text, and export them to CSV
- Profile page: change your name, email and password (changing the password signs out other devices)
- Light and dark mode, responsive layout with a sidebar on desktop and a drawer on phones
- Each user can only see and change their own data (checked in code and tested)

## Run locally

You need PHP 8.2+, Composer and Node.js 20+. Use two terminals.

**1. Server (API), on http://127.0.0.1:8000**

```bash
cd server
composer install            # only needed after cloning
cp .env.example .env        # only needed after cloning
php artisan key:generate    # only needed after cloning
php artisan migrate:fresh --seed
composer serve             # starts the API with OPcache (see below)
```

`composer serve` runs `server/serve.php`, which starts PHP's built-in server with OPcache turned on. With plain `php artisan serve`, PHP re-reads about 540 files on every request, which takes 0.7–2 s per API call on Windows. With OPcache it takes about 50–200 ms. Code changes still show up straight away. `php artisan serve` still works, just slower.

**2. Client (React), on http://localhost:5173**

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173 and log in with **demo@example.com / password**. The demo account has 6 months of sample data.

In development, Vite forwards every `/api` request to `http://127.0.0.1:8000` (see `client/vite.config.js`), so you don't need any CORS setup locally.

## Run the tests

```bash
cd server
php artisan test
```

The tests in `server/tests/Feature/ExpenseTrackerTest.php` cover:

- registration, login, token use and logout
- profile and password changes
- the add, view, edit and delete flow
- validation
- users being blocked from other users' data
- the dashboard totals and budget
- filtering and CSV export
- categories (add, rename, delete)
- page size

## API

Every endpoint is under `/api` and returns JSON. Apart from register and login, every endpoint needs the header `Authorization: Bearer <token>`.

| Method | Path | Purpose |
|---|---|---|
| POST | `/register` | Create account → `{ user, token }` |
| POST | `/login` | Log in → `{ user, token }` (max 5 a minute) |
| POST | `/logout` | Revoke the current token |
| GET | `/user` | The logged-in user |
| PUT | `/user` | Update name and email |
| PUT | `/user/password` | Change password `{ current_password, password, password_confirmation }` |
| GET | `/dashboard?month=YYYY-MM` | Totals, budget, chart data, recent expenses |
| GET | `/expenses?month=&category_id=&search=&page=&per_page=` | Paginated list (default 15 a page, 5–100) + `filtered_total` |
| POST | `/expenses` | Add an expense |
| GET / PUT / DELETE | `/expenses/{id}` | View / update / delete one expense |
| GET | `/expenses/export?month=&category_id=&search=` | CSV download |
| GET / POST | `/categories` | List (with counts and totals) / add |
| PUT | `/categories/{id}` | Rename |
| DELETE | `/categories/{id}` | Delete (its expenses become "Uncategorised") |
| PUT | `/budget` | Set a month's budget `{ month, amount }` |

Validation errors come back as `422` with `{ message, errors: { field: [...] } }`.

## Database tables

| Table | Key columns |
|---|---|
| users | id, name, email, password |
| personal_access_tokens | Sanctum API tokens |
| categories | id, user_id → users, name (unique per user) |
| expenses | id, user_id → users, category_id → categories (nullable), title, amount, spent_on, notes |
| budgets | id, user_id → users, month (YYYY-MM, unique per user), amount |

## Deploy to Azure

The server and client are deployed separately.

### Server: Azure App Service (PHP)

1. **Create the database.** In the Azure portal, create an *Azure Database for MySQL – Flexible Server* (Burstable B1ms is the cheapest tier).
   - Create a database called `expense_tracker`.
   - Under *Networking*, tick "Allow public access from any Azure service".
2. **Create the web app.** Create a *Web App*: Publish = Code, Runtime = PHP 8.x, OS = Linux, plan = Free F1 or Basic B1.
3. **Add the settings.** In *Web App → Settings → Environment variables*, add:

   ```
   APP_ENV=production
   APP_DEBUG=false
   APP_KEY=        (run `php artisan key:generate --show` locally and paste the value)
   APP_URL=https://<your-api>.azurewebsites.net
   FRONTEND_URL=https://<your-client-url>
   DB_CONNECTION=mysql
   DB_HOST=<your-server>.mysql.database.azure.com
   DB_PORT=3306
   DB_DATABASE=expense_tracker
   DB_USERNAME=<admin user>
   DB_PASSWORD=<admin password>
   MYSQL_ATTR_SSL_CA=/etc/ssl/certs/ca-certificates.crt
   LOG_CHANNEL=stderr
   ```

   `FRONTEND_URL` is the client's address. CORS only allows requests from this origin; you can give several, separated by commas.
4. **Set the startup command.** In *Configuration → General settings → Startup Command*, enter:

   ```
   bash /home/site/wwwroot/azure-startup.sh
   ```

   This points Nginx at Laravel's `public` folder, runs the migrations and caches the config.
5. **Connect GitHub.** In *Deployment Center*, choose GitHub and your repo. Because the app is in the `server/` folder, edit the generated GitHub Actions workflow so it builds and deploys from `server/`.

### Client: Azure Static Web Apps

1. Create a *Static Web App* and connect it to the GitHub repo, with:
   - App location: `client`
   - Output location: `dist`
2. Set the build-time environment variable `VITE_API_URL=https://<your-api>.azurewebsites.net`. You can add it as `env:` on the build step in the generated workflow.
3. `client/public/staticwebapp.config.json` sends every route to `index.html`, so links such as `/expenses` still work when the page is refreshed.

Finally, turn on *HTTPS Only* for the API, plus *Application Insights* and *App Service logs* for monitoring.

## Security notes

- Secrets live only in environment variables, never in the code.
- React escapes all output (protects against XSS). Eloquent uses prepared statements (protects against SQL injection).
- Auth uses Sanctum Bearer tokens rather than cookies, so CSRF does not apply. Logging out revokes the token on the server.
- CORS only allows the client origin(s) listed in `FRONTEND_URL`.
