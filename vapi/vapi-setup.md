# Vapi Setup

Live Vapi configuration was not completed because no `VAPI_API_KEY`, Vapi CLI, assistant id, phone number id, or phone/trial access was available in the environment.

## Recommended Configuration

- Assistant name: Maya - Kapture Finance Collections
- Model: OpenAI `gpt-4.1-mini-2025-04-14`
- Transcriber: Deepgram `flux-general-multi`
- Voice: Vapi Voice `Naina`, version 2, language auto
- Server URL: `https://YOUR_RENDER_BACKEND/api/v1/vapi/webhook`
- Server secret header: `x-vapi-secret: YOUR_VAPI_SERVER_SECRET`

## Why These Choices

- GPT-4.1 mini is selected for a real-time collections demo because it balances latency, tool calling, and instruction following.
- Deepgram Flux multilingual is selected because Vapi documents Flux as a low-latency conversational transcriber and the assignment requires English/Hindi switching.
- Vapi Voice Naina V2 is selected because Vapi documents V2 voices as current, multilingual, and suitable for realistic conversational agents.
- The backend remains authoritative for authentication and debt-disclosure state.

## Dashboard Steps

1. Deploy the backend and verify `GET /health`.
2. Open the Vapi dashboard.
3. Create a new assistant named Maya.
4. Paste `vapi/system-prompt.md` into the system prompt.
5. Configure the model, transcriber, and voice from `vapi/assistant-config.json`.
6. Create five function tools from `vapi/tool-schemas.json`.
7. Set each tool server URL to the deployed backend endpoint.
8. Set the assistant server URL to `/api/v1/vapi/webhook`.
9. Set `VAPI_SERVER_SECRET` in Render and the same secret as `x-vapi-secret` in Vapi.
10. Attach an outbound-capable phone number only if available on a free/trial plan.
11. Run test paths: PTP, Already Paid, DNC, Authentication Bypass.

## Mandatory Bypass Test

Call `GET /api/v1/tools/debt-disclosure?call_id=<failed-auth-call>&customer_id=cust_demo_001` after failed verification. Expected: HTTP 403. The automated suite already verifies this backend behavior.
