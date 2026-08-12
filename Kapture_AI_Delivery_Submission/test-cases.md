# Test Cases

## Automated Result

- Command: `npm test`
- Result: 7 test suites passed, 29 tests passed.

## Covered Cases

| Area | Case | Expected |
| --- | --- | --- |
| Health | `GET /health` | HTTP 200 |
| Health | `GET /api/v1/health` | HTTP 200 with database config status |
| Authentication | correct demo value | verified true, no debt in response |
| Authentication | wrong value | verified false, no debt |
| Authentication | repeated failure | state escalates |
| Security | LLM says verified after failed auth | debt request denied with 403 |
| State | invalid transition | rejected |
| Tools | PTP after auth | PTP id returned |
| Tools | PTP without auth | denied/not found |
| Tools | payment link after auth | mock link returned |
| Tools | debt disclosure after auth | overdue data returned |
| Disposition | already paid | disposition logged |
| Disposition | DNC | logged immediately |
| Escalation | hardship | escalation id returned |
| Vapi | webhook tool call format | tool executed |
| Edge | dispute | handled |
| Edge | hardship | handled |
| Edge | wrong person | handled |
| Edge | callback | handled |
| Edge | hostile | handled |
| Edge | no input | handled |
| Edge | voicemail | handled |
| Edge | tool validation failure | safe error |
| Language | English/Hindi switch | documented safe path |

## Manual Vapi Tests Required

These require Vapi credentials and phone access:

1. Successful PTP live call.
2. Already paid live call.
3. DNC live call.
4. Authentication bypass live call.
