# Kapture Collections Voicebot

Maya is a demo outbound collections voice assistant for Kapture Finance. The project implements a Node.js, TypeScript, Express, Zod, Jest, Supertest, and MySQL-ready backend for Vapi custom tools.

The most important rule is enforced in backend code: debt information is never available before backend authentication succeeds. The LLM prompt is not trusted for authentication.

## Architecture

Customer phone call -> Vapi -> STT -> LLM -> Maya -> Vapi tools -> Node.js API -> backend state machine -> services -> MySQL.

Key files:

- `src/app.ts`: Express app.
- `src/state/stateMachine.ts`: authentication and transition guardrails.
- `src/tools/`: Vapi tool wrappers.
- `src/services/`: business logic.
- `src/repositories/`: in-memory test repositories and MySQL runtime repositories.
- `database/schema.sql`: MySQL schema.
- `database/seed.sql`: safe demo seed data.
- `vapi/`: system prompt, tool schemas, assistant config, setup notes.
- `docs/`: HLD, diagrams, test cases, deployment, demo, and evaluation mapping.

## Technology Stack

- Backend: Node.js, TypeScript, Express.
- Validation: Zod.
- Database target: MySQL.
- Tests: Jest and Supertest.
- Security: Helmet, CORS configuration, rate limiting, safe error responses, redacted logs.
- Voice platform: Vapi.
- Recommended Vapi model: OpenAI `gpt-4.1-mini-2025-04-14`.
- Recommended STT: Deepgram `flux-general-multi`.
- Recommended TTS: Vapi Voice `Naina` V2 with automatic language support.

## Setup

```bash
npm install
```

Create `.env` from `.env.example` if running outside tests.

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

## Environment Variables

Do not commit `.env`.

Required for local API:

- `NODE_ENV`
- `PORT`

Required for MySQL integration:

- `DATABASE_URL` or `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`
- `MYSQL_SSL=true` for providers that require TLS
- `MYSQL_SSL_REJECT_UNAUTHORIZED=true` by default

Required for Vapi live configuration:

- `VAPI_API_KEY`
- `VAPI_ASSISTANT_ID`
- `VAPI_PHONE_NUMBER_ID`
- `VAPI_SERVER_SECRET`

Optional:

- `PAYMENT_BASE_URL`
- `ALLOWED_ORIGINS`

## Run Locally

```bash
npm run dev
```

Health:

```bash
curl http://localhost:3000/health
```

## Database

Apply schema and seed only after configuring MySQL:

```bash
npm run seed
```

Verify the live MySQL connection and seed data:

```bash
npm run db:check
```

Demo data:

- Customer reference: `cust_demo_001`
- Name: Rahul Sharma
- Safe demo verification value: `0426`
- Loan: Personal Loan
- Overdue EMI: INR 8,499
- Days past due: 12

No real personal information is used.

## API Endpoints

- `GET /health`
- `GET /api/v1/health`
- `GET /api/v1/demo/customer`
- `POST /api/v1/tools/verify-customer`
- `POST /api/v1/tools/log-promise-to-pay`
- `POST /api/v1/tools/send-payment-link`
- `POST /api/v1/tools/mark-disposition`
- `POST /api/v1/tools/escalate`
- `POST /api/v1/vapi/webhook`

Additional security test endpoint:

- `GET /api/v1/tools/debt-disclosure`

## Tool Examples

Verify customer:

```json
{
  "customer_reference": "cust_demo_001",
  "verification_value": "0426"
}
```

Log PTP:

```json
{
  "customer_id": "cust_demo_001",
  "call_id": "call_from_verify_response",
  "amount": 8499,
  "promise_date": "2026-08-14"
}
```

## Security

- Zod validates request bodies.
- Backend state enforces authentication.
- Debt disclosure is denied in `INIT`, `IDENTITY_CONFIRMATION`, and `AUTH_PENDING`.
- Logs redact secrets and verification values.
- Error responses avoid stack traces and internal details.
- Vapi webhook can be protected with `VAPI_SERVER_SECRET`.
- `.env` and secret files are ignored by Git.

## Compliance Notes

This is a demo implementation, not legal advice. Production use must be reviewed against applicable laws, regulations, calling-hour rules, consent requirements, and client policy.

Implemented guardrails include identity disclosure, company disclosure, purpose disclosure after authentication, DNC handling, no harassment, no threats, no false claims, no third-party debt disclosure, human escalation, and safe closure.

## Testing

```bash
npm test
```

Current local result:

- 7 test suites passed.
- 29 tests passed.

## Build

```bash
npm run build
```

## Vapi Setup

Use:

- `vapi/system-prompt.md`
- `vapi/tool-schemas.json`
- `vapi/assistant-config.json`
- `vapi/vapi-setup.md`

Live assistant creation requires Vapi credentials and phone/trial access. No assistant ID is fabricated in this repository.

## Render Deployment

`render.yaml` is included. Configure these environment variables in Render:

- `NODE_ENV=production`
- `DATABASE_URL` or MySQL variables
- `PAYMENT_BASE_URL`
- `ALLOWED_ORIGINS`
- `VAPI_SERVER_SECRET`

Build command:

```bash
npm install && npm run build
```

Start command:

```bash
npm start
```

Verify:

```bash
curl https://YOUR_REAL_RENDER_URL/health
```

## Known Limitations

- MySQL runtime repositories are implemented. Live MySQL verification requires a cloud or local MySQL database URL.
- GitHub repository: https://github.com/rsurya1304/kapture-collections-voicebot
- Render deployment was not completed because Render CLI/token/dashboard auth was unavailable.
- Vapi assistant creation and live calls were not completed because Vapi credentials, phone number, and live call access were unavailable.
- Payment links are intentionally mock links and do not process money.

## Submission

Use `Kapture_AI_Delivery_Submission.zip` after it is generated. It contains the HLD PDF, prompt, tool schemas, diagrams, test cases, demo script, deployment notes, and link status files.
