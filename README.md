# ResolveNow

ResolveNow is a full-stack civic complaint management platform. Citizens can
submit and track local issues, organizations can manage assigned complaints,
and administrators can moderate activity and oversee the platform.

## Project structure

```text
ResolveNow/
├── frontend/   # React application, citizen feed, maps, chat and portals
├── backend/    # Express API, PostgreSQL access and realtime services
└── README.md
```

## Main capabilities

- Citizen complaint submission and status tracking
- Organization assignment and complaint management
- Administrator dashboard and moderation workflows
- Email verification and JWT authentication
- Role-aware citizen, organization and administrator experiences
- Real-time messaging and complaint updates with Socket.IO
- Google Maps complaint visualization
- Secure image uploads and PDF report generation
- Notifications, reports, voting, reviews and friend workflows
- Responsive UI with browser-level testing

## Technology

### Frontend

React, JavaScript, Redux Toolkit, React Router, Tailwind CSS, Vite,
Google Maps, Socket.IO client, Vitest and Playwright.

### Backend

Node.js, Express, PostgreSQL, JWT, Socket.IO, Multer, Sharp, PDFKit,
Docker and Vitest/Supertest.

## Local development

### 1. Start the API

```powershell
cd backend
npm ci
npm start
```

Configure the backend environment variables required by the API before starting
it. PostgreSQL must be running separately.

### 2. Start the frontend

```powershell
cd frontend
npm ci
npm run dev
```

## Verification

Frontend:

```powershell
cd frontend
npm run lint
npm test
npm run build
npm run test:browser
```

Backend:

```powershell
cd backend
npm run lint
npm test
```

## Project documentation

- [Frontend README](frontend/README.md)
- [Backend README](backend/README.md)
- [Frontend browser-testing notes](frontend/BVI_BROWSER_TESTING.md)
- [Frontend design validation](frontend/DESIGN_SPEC_VALIDATION.md)

## Security

Never commit `.env` files, API keys, database passwords, JWT secrets or
provider credentials. Use the example environment files and deployment-secret
storage. Uploads and authentication flows should be reviewed before handling
real citizen data.

## Project status

This repository is a portfolio and academic project. Run the verification
commands above before making release claims, and treat deployment configuration
as environment-specific.
