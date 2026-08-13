# Deployment

## Local Status

The backend builds and passes automated tests locally. MySQL, Render CLI, GitHub CLI, Vapi CLI, and external credentials were unavailable, so live deployment was not performed.

## Render Deployment

Use `render.yaml`.

Build command:

```bash
npm install && npm run build
```

Start command:

```bash
npm start
```

Health check path:

```text
/health
```

Set environment variables:

- `NODE_ENV=production`
- `PORT=3000`
- `DATABASE_URL` or `MYSQL_*`
- `MYSQL_SSL=true` if the provider requires TLS
- `MYSQL_SSL_REJECT_UNAUTHORIZED=true`
- `PAYMENT_BASE_URL`
- `ALLOWED_ORIGINS`
- `VAPI_SERVER_SECRET`

Before deploying Vapi against the backend, run:

```bash
npm run seed
npm run db:check
```

## Verification

After Render deploys, run:

```bash
curl https://YOUR_REAL_RENDER_URL/health
```

Expected:

```json
{
  "status": "ok",
  "service": "kapture-collections-voicebot"
}
```

Do not submit a Render URL until this returns HTTP 200.

## GitHub

If GitHub CLI is installed and authenticated:

```bash
gh repo create kapture-collections-voicebot --public --source . --remote origin --push
```

If using dashboard:

1. Create an empty GitHub repository.
2. Add it as `origin`.
3. Push `master` or rename to `main` and push.

No force push is required.

## Vapi

Use `vapi/vapi-setup.md`. Configure tools only after the backend has a verified public HTTPS URL.
