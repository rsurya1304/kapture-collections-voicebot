# High Level Design: Kapture Collections Voicebot

## Executive Summary

Maya is a Vapi-based outbound voice assistant for a Kapture Finance collections demo. The system handles safe customer identification, mock authentication, overdue EMI discussion, promise-to-pay logging, payment-link generation, hardship, dispute, DNC, already-paid, wrong-person, callback, escalation, voicemail, no-input, and final disposition paths.

The backend is intentionally authoritative. The LLM cannot authenticate a customer or unlock debt details by itself.

## Problem Statement

Routine collections calls require consistent, polite, compliant handling. The voice agent must reduce manual effort while preventing common risks: third-party debt disclosure, harassment, false claims, unsupported payment confirmation, and authentication bypass.

## Goals

- Build a working Node.js and TypeScript API for Vapi tool calls.
- Enforce authentication before debt disclosure.
- Provide a MySQL schema and seed data.
- Support common collections outcomes and edge cases.
- Provide automated tests, deployment configuration, Vapi configuration, and submission documentation.

## Non-Goals

- No real payment processing.
- No production compliance certification.
- No paid cloud resources.
- No Java/Spring Boot, microservices, Kubernetes, Kafka, or Redis.
- No fabricated live call, assistant, GitHub, or Render URLs.

## Assumptions

- Demo customer data is synthetic.
- Authentication uses a safe demo value, not regulated identity data.
- MySQL credentials will be supplied later for live persistence.
- Vapi, Render, and GitHub require user-owned account access.

## Architecture

Customer -> Telephony -> Vapi -> STT -> LLM -> TTS -> Maya -> Tools -> Node.js API -> State Machine -> Services -> MySQL.

See `docs/architecture.svg`.

## Voice Pipeline

- Telephony: Vapi phone call infrastructure.
- STT: Deepgram Flux multilingual configuration for low-latency speech recognition.
- LLM: OpenAI GPT-4.1 mini configuration for instruction following and tool use.
- TTS: Vapi Voice Naina V2 with automatic language support.
- Backend tools: Express endpoints that validate inputs and enforce state.

## Backend

The backend uses strict TypeScript, Express, async/await, Zod validation, centralized errors, redacted structured logging, repository/service separation, and testable business logic.

## Database

MySQL tables:

- `customers`
- `loans`
- `calls`
- `payment_promises`
- `dispositions`
- `escalations`

Relationships:

`customers -> loans -> calls -> payment_promises/dispositions/escalations`

## Latency Budget

Target demo latency:

- STT partial/final transcript: under 700 ms.
- LLM reasoning and tool selection: under 1200 ms.
- Tool response: under 500 ms for in-region backend.
- TTS first audio: under 800 ms.
- End-to-end turn: roughly 2-4 seconds depending on telephony and provider conditions.

These are design targets, not measured production metrics.

## State Machine

States:

`INIT`, `IDENTITY_CONFIRMATION`, `AUTH_PENDING`, `AUTHENTICATED`, `NEGOTIATION`, `PTP_COLLECTED`, `HARDSHIP`, `DISPUTE`, `ALREADY_PAID`, `CALLBACK_REQUESTED`, `WRONG_PERSON`, `DNC`, `ESCALATED`, `CALL_ENDED`.

Debt data is denied in `INIT`, `IDENTITY_CONFIRMATION`, and `AUTH_PENDING`.

## Intents and Entities

Supported intents:

`WILL_PAY`, `CANNOT_PAY`, `HARDSHIP`, `DISPUTE`, `ALREADY_PAID`, `WRONG_PERSON`, `CALLBACK_REQUEST`, `DNC`, `HOSTILE`, `REQUEST_HUMAN`, `NO_INPUT`, `VOICEMAIL`, `UNCLEAR`, `ENGLISH_SWITCH`, `HINDI_SWITCH`.

Entities:

- payment amount
- payment date
- callback date/time
- dispute reason
- hardship reason
- language

## Tools

- `verify_customer`
- `log_promise_to_pay`
- `send_payment_link`
- `mark_disposition`
- `escalate_to_agent`

## Authentication

The demo verification value is `0426`. It is safe mock data. The backend keeps `authenticated` on the call record and denies protected actions unless authenticated.

Critical bypass rule:

`AUTH_PENDING` plus LLM statement "Customer is verified" plus debt request results in HTTP 403.

## Security

- Strict input validation with Zod.
- Safe demo authentication.
- No hard-coded secrets.
- `.env` excluded from Git.
- Helmet security headers.
- CORS allowlist support.
- Rate limiting.
- Redacted structured logs.
- Safe error responses.
- Vapi server-secret support.

## Compliance Guardrails

- Identity and company disclosure.
- Purpose disclosure after authentication.
- No third-party debt disclosure.
- No threats, shame, harassment, or false claims.
- DNC respected immediately.
- Human escalation for hardship, disputes, legal requests, complex cases, and human requests.
- Production compliance must be reviewed by qualified counsel and client policy owners.

## Edge Cases

Handled or documented:

- already paid
- dispute
- DNC
- wrong person
- wrong number
- failed authentication
- repeated authentication failure
- callback
- hardship
- hostile customer
- voicemail
- no input
- interruption
- human request
- off-topic request
- tool failure
- database unavailable
- Hindi switch
- English switch
- authentication bypass attempt

## Observability

Logs include:

- `call_id`
- timestamp
- state
- intent
- tool
- tool result
- latency
- error
- disposition

Sensitive values are redacted.

Suggested metrics:

- authentication rate
- PTP rate
- containment rate
- escalation rate
- DNC rate
- dispute rate
- average latency
- tool failure rate
- call drop rate
- call duration

No production metrics are claimed.

## Testing

Automated tests cover health, authentication, state transitions, debt disclosure, PTP, payment link, disposition, escalation, DNC, already paid, tool failure, security bypass, Vapi webhook handling, and edge cases.

Local result: 29 tests passed.

## Deployment

Render configuration is included in `render.yaml`.

Required manual deployment when credentials are available:

1. Push repository to GitHub.
2. Create Render web service from repo.
3. Set environment variables.
4. Deploy.
5. Verify `GET /health`.
6. Configure Vapi tools with deployed URLs.

## Failure Handling

- Invalid input: HTTP 400.
- Unauthenticated protected operation: HTTP 403.
- Missing call/customer: HTTP 404.
- Invalid state transition: HTTP 409.
- Unexpected failure: HTTP 500 with safe message.

## Trade-Offs

- In-memory repository enables local tests without MySQL; production should use a MySQL repository implementation.
- Mock payment links avoid payment risk.
- Vapi configuration is file-ready but live creation is blocked without credentials.

## Future Improvements

- Add MySQL-backed repository classes.
- Add OpenAPI specification.
- Add live dashboard for QA and call review.
- Add provider fallback plans.
- Add structured call summaries.
- Add production compliance configuration for calling windows and consent.
