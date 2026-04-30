# Song requests

Tiny Next.js site: anyone can submit a song; you log in with one password to see and manage the queue.

- Public form at `/`
- Admin login at `/admin/login`
- Admin dashboard at `/admin` (mark-played + delete)
- Rate limit: 1 submission per minute per IP

## Stack

- Next.js (App Router) — deployed to Vercel
- Firebase Firestore — accessed server-side via the Admin SDK with a service account
- Single-password admin gate using a signed HTTP-only cookie

## Setup

### 1. Firebase

1. Create a project at <https://console.firebase.google.com>.
2. **Build → Firestore Database → Create database** (production mode is fine — all writes go through the Admin SDK, which bypasses security rules).
3. **Project settings → Service accounts → Generate new private key**. This downloads a JSON file with `project_id`, `client_email`, and `private_key`. Keep this file secret.

No collections to create up front — `requests` and `rate_limit` are created on first write.

### 2. Local dev

```bash
cp .env.example .env.local
# fill in values from the service account JSON
npm install
npm run dev
```

Notes:
- `FIREBASE_PRIVATE_KEY` must keep the `\n` escape sequences when pasted into a `.env.local` line — wrap the value in double quotes. The app converts `\n` back to real newlines at runtime.
- `COOKIE_SECRET` should be a long random string — e.g. `openssl rand -hex 32`.

### 3. Deploy to Vercel

1. Push this repo to GitHub.
2. Import the repo at <https://vercel.com/new>.
3. Add the five env vars from `.env.example` in the Vercel project settings. For `FIREBASE_PRIVATE_KEY`, paste the value with `\n` escape sequences (Vercel preserves them as literal backslash-n).
4. Deploy.

## Env vars

| Name | What it is |
| --- | --- |
| `FIREBASE_PROJECT_ID` | From the service account JSON (`project_id`) |
| `FIREBASE_CLIENT_EMAIL` | From the service account JSON (`client_email`) |
| `FIREBASE_PRIVATE_KEY` | From the service account JSON (`private_key`), with `\n` escape sequences |
| `ADMIN_PASSWORD` | The password you'll type at `/admin/login` |
| `COOKIE_SECRET` | Random ≥16-char string used to sign the admin session cookie |
