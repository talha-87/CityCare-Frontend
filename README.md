# CityCare Frontend

Next.js App Router frontend for **CityCare – City Service & Complaint Management Platform**.

## Stack
- Next.js App Router + TypeScript
- Tailwind CSS v4
- TanStack Query for API/server state
- React Hook Form + Zod for validated forms
- Custom JWT auth using the deployed CityCare API
- Recharts for dashboard visualizations
- Sonner toast notifications

## Run locally
1. Install Node.js 20.9+.
2. Copy `.env.example` to `.env.local`.
3. Set the API URL and the three dedicated demo account passwords.
4. Install and run:
   ```bash
   npm install
   npm run dev
   ```
5. Open http://localhost:3000

## Backend
`NEXT_PUBLIC_API_BASE_URL` defaults to the deployed API prefix:
`https://citycare-api-ti1n.onrender.com/api/v1`

If the browser reports a CORS error after deployment, add the exact frontend origin to the Render backend's `CORS_ORIGIN` environment variable (comma-separated origins if needed), then redeploy/restart the API.

## Important demo-account security
The three quick-login accounts are intentionally client-visible demo credentials. Use dedicated test accounts only; never use personal or production passwords. The `.env.example` values are placeholders.

## Implemented route map
- Public: `/`, `/about`, `/services`, `/contact`, `/faq`
- Auth: `/login`, `/register`
- Citizen: `/citizen/dashboard`, `/citizen/complaints`, `/citizen/complaints/new`, `/citizen/applications`, `/citizen/applications/new`, `/citizen/payments`, `/citizen/profile`
- Staff: `/staff/dashboard`, `/staff/assignments`, `/staff/applications`, `/staff/profile`
- Admin: `/admin/dashboard`, `/admin/complaints`, `/admin/users`, `/admin/departments`, `/admin/categories`, `/admin/payments`, `/admin/audit-logs`
- Payment returns: `/payment/success`, `/payment/cancel`

Role access is checked in the shared protected layout and again by the backend API. UI guards are convenience only; backend authorization remains authoritative.

## API integration notes
The frontend uses the actual API paths documented in the uploaded CityCare backend Postman guide. No core workflow uses mock API records. Empty and failed API states are shown explicitly. The backend calculates service fees; the browser does not submit fee amounts. SSLCommerz checkout opens the `gatewayPageUrl` returned by the API.
