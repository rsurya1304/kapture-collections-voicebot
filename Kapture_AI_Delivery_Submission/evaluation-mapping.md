# Evaluation Mapping

| Requirement | Implementation |
| --- | --- |
| Node.js + TypeScript + Express backend | `src/app.ts`, `src/server.ts` |
| MySQL database design and runtime access | `database/schema.sql`, `database/seed.sql`, `src/repositories/mysql.repository.ts` |
| Demo customer Rahul Sharma | `database/seed.sql`, `src/repositories/memoryStore.ts` |
| Customer authentication | `src/services/customer.service.ts` |
| No debt before authentication | `src/state/stateMachine.ts`, `tests/security.test.ts` |
| Backend does not trust LLM auth claims | `assertDebtAccess`, bypass test |
| PTP tool | `src/tools/logPromiseToPay.tool.ts` |
| Payment link tool | `src/tools/sendPaymentLink.tool.ts` |
| Disposition tool | `src/tools/markDisposition.tool.ts` |
| Escalation tool | `src/tools/escalateToAgent.tool.ts` |
| Verify customer tool | `src/tools/verifyCustomer.tool.ts` |
| Vapi webhook | `src/controllers/vapi.controller.ts` |
| English/Hindi switching | `vapi/system-prompt.md`, test documentation |
| DNC | prompt, disposition service, tests |
| Already paid | prompt, disposition service, tests |
| Hardship/dispute escalation | prompt, escalation service, tests |
| Security controls | Helmet, CORS, rate limit, validation, redacted logs |
| Automated tests | `tests/` |
| HLD | `docs/HLD.md`, `docs/HLD.pdf` |
| Architecture diagram | `docs/architecture.mmd`, `docs/architecture.svg` |
| State diagram | `docs/state-machine.mmd`, `docs/state-machine.svg` |
| Vapi setup | `vapi/assistant-config.json`, `vapi/tool-schemas.json`, `vapi/vapi-setup.md` |
| Render config | `render.yaml`, `docs/deployment.md` |
| README | `README.md` |
| Demo script | `docs/demo-script.md` |
| Submission package | `Kapture_AI_Delivery_Submission/`, zip |
| No fake URLs | final report and link files use NOT AVAILABLE where blocked |
