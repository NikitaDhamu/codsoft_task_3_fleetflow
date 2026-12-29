# FleetFlow

FleetFlow brings shipment creation, driver and vehicle assignment, live location sharing, status updates, and customer tracking into one delivery operations workspace.

**Live demo:** [https://fleetflow-murex.vercel.app](https://fleetflow-murex.vercel.app)

## Run locally

Requirements: Node.js 20+ and Docker, or a PostgreSQL database.

1. Copy `.env.example` to `.env` and set a long random `NEXTAUTH_SECRET` and a development-only `SEED_PASSWORD`. Keep `.env` private.
2. Start the local database with `docker compose up -d`, or configure `DATABASE_URL` for your PostgreSQL instance.
3. Install dependencies with `npm install`.
4. Apply the checked-in database migrations with `npx prisma migrate deploy`.
5. Seed development demo data with `npx prisma db seed`, then start the app with `npm run dev`.
6. Open [http://localhost:3000](http://localhost:3000).

## Demo flow

Use the development accounts created by the seed script to try the admin, driver, and customer dashboards. Admins can create shipments and assign drivers and vehicles; drivers can share their location and update delivery status; customers can watch their shipments. Public tracking is available at `/track`. Phone GPS requires HTTPS (localhost on the same computer also works).

## Production deployment

For Vercel, configure these environment variables for the Production environment:

- `DATABASE_URL`: connection string for a PostgreSQL database.
- `NEXTAUTH_SECRET`: a unique, long random secret.
- `NEXTAUTH_URL`: the public URL of the deployed app, such as `https://your-project.vercel.app`.

Apply database migrations with `npx prisma migrate deploy` before serving production traffic. Then build and deploy the app. Do not seed production data. Never commit `.env` or paste database credentials into source files.

Vercel production builds run the checked-in migrations before building the app. Preview builds skip database migrations.
