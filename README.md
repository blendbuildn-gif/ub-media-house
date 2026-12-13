# UB Media House — Full-Stack Digital Agency Website

**Tagline:** Turning Businesses into Brands.  
**Location:** Jaipur, Rajasthan, India (Working Across India)  
**Instagram:** `@ub_media_house`

## Tech Stack
- **Frontend:** Semantic HTML5, Modular CSS3 (Swiss-editorial grid, `clamp()` fluid typography), Vanilla ES Modules, GSAP + ScrollTrigger, Lenis Smooth Scroll
- **Backend:** Node.js 18+, Express.js, PostgreSQL 16, Sequelize ORM, JWT (`HttpOnly` Cookie Auth), `bcryptjs`, Helmet, CORS, Express Rate Limit, Multer
- **Infrastructure:** Docker & Docker Compose, Sequelize CLI migrations & seeders

## Pages & Routes
- `/` — Home (Hero, Animated Brand Statement, Selected Work, Services, Process, Testimonials)
- `/about` — About Us (Philosophy, Mission & Vision, 5-Step Approach, Verified Stats, Admin-Editable Team)
- `/services` — Services (All 6 Core Capabilities with Deliverables, Benefits & Project References)
- `/work` — Our Work / Portfolio (Filterable by Category)
- `/work/:slug` — Individual Project Detail Page
- `/process` — Our Process (01 Discover → 05 Optimize)
- `/contact` — Contact & Project Brief Form (Connected to PostgreSQL + WhatsApp/Instagram/Email)
- `/admin/login` & `/admin` — Protected Admin Dashboard (KPIs, Portfolio CRUD + Media Upload, Services CRUD, Inquiries Triage, Testimonials CRUD, Site/SEO Settings)
- `/sitemap.xml` & `/robots.txt` — Dynamic SEO endpoints

## Quick Start (Docker Compose — Recommended)
```bash
cp .env.example .env
# Update JWT_SECRET and DB_PASSWORD in .env
docker compose up --build
```
The app will run on `http://localhost:3000`, automatically run PostgreSQL migrations, and seed initial data.

## Local Setup (Without Docker)
1. Ensure Node.js 18+ and PostgreSQL 14+ are running.
2. Create the database:
   ```bash
   createdb ub_media_house
   ```
3. Install dependencies and configure environment:
   ```bash
   npm install
   cp .env.example .env
   ```
4. Run migrations and seeders:
   ```bash
   npm run migrate
   npm run seed
   ```
5. Start the server:
   ```bash
   npm start
   ```

## Default Admin Credentials (Change After First Login)
Configured via `.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`):
- **Email:** `admin@ubmediahouse.in`
- **Password:** `ChangeMe!UB2026`

## Running Tests
```bash
npm test
```
