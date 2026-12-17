# Promise Keeper

Promise Keeper is a React frontend for creating and tracking personal promises. It helps users organize commitments, follow deadlines, and keep track of completed or recurring promises.

## Features

- Create, edit, filter, sort, and search promises.
- Track due dates, priorities, categories, and promise status.
- Support one-time promises and recurring promises.
- Review promise details and update progress.
- Register and sign in with email or Google, manage a profile, and request a password reset.
- Browse the About and Contact pages.

## Built With

- React 19
- Vite
- React Router
- Tailwind CSS 4
- React Toastify
- Google OAuth

## Getting Started

### Requirements

- Node.js and npm
- A running Promise Keeper backend

### Install and run

```bash
npm install
npm run dev
```

Vite prints the local development URL after the server starts.

### Environment variables

Create a `.env.local` file in the project root and configure the frontend integrations:

```env
VITE_BACKEND_URL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
VITE_CONTACT_EMAIL=you@example.com
```

`VITE_BACKEND_URL` should point to the backend API. Google sign-in requires a configured OAuth client ID. `VITE_CONTACT_EMAIL` sets the contact address shown by the Contact page. Vite exposes `VITE_` variables in the browser, so do not put private credentials or server secrets in this file.

## Available Scripts

```bash
npm run dev      # Start the development server
npm run build    # Create a production build in dist/
npm run preview  # Preview the production build locally
npm run lint     # Run ESLint
```

## Backend Integration

The frontend reads the backend base URL from `VITE_BACKEND_URL`. Account, profile, and promise data are loaded through that API. Password recovery uses `POST /reset/request` to send a six-digit code and `PUT /reset/password-reset` to update the password.
