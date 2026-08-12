# Project Plan

## Objective

Build a working, tested, documented Node.js and TypeScript backend for a Vapi collections voice assistant named Maya for the Kapture Finance demo assignment.

## Execution Phases

1. Inspect the machine, workspace, Git state, and available credentials.
2. Scaffold the TypeScript Express backend.
3. Implement configuration, middleware, routes, services, repositories, state machine, and tool handlers.
4. Add MySQL schema and seed files.
5. Add automated Jest and Supertest coverage for health, authentication, state, tools, dispositions, edge cases, and security bypass attempts.
6. Prepare Vapi prompt, tool schemas, assistant configuration, and setup documentation.
7. Produce HLD, diagrams, deployment notes, demo script, test cases, evaluation mapping, and submission checklist.
8. Run lint, tests, and production build.
9. Initialize Git history and attempt GitHub/Render/Vapi automation only if authenticated credentials are available.
10. Package submission artifacts and report verified status without fabricating URLs or live-call results.

## Local Inspection Result

- OS: Windows 11 Home Single Language, 64-bit.
- Node.js: available.
- npm and npx: available.
- Git: available.
- GitHub CLI: not installed.
- MySQL client/server: not installed.
- Docker: not installed.
- Render CLI: not installed.
- Vapi CLI: not installed.
- Java and Maven: available but not used for this project.
- Python: available.
- Git repo: present, empty, no commits, no remote.
- Environment credentials checked by presence only: Vapi, Render, GitHub, and MySQL credentials were not present.

## Implementation Decisions

- Use Node.js, TypeScript strict mode, Express, Zod, mysql2, Jest, and Supertest.
- Keep the runtime MySQL-ready through `DATABASE_URL` or `MYSQL_*` variables.
- Use an in-memory repository for local tests because local MySQL and Docker are unavailable.
- Enforce authentication and debt-disclosure rules in backend state machine logic, never in the LLM prompt alone.
- Use mock payment links only; the project does not process real payments.
- Provide Vapi-ready configuration and manual setup instructions when credentials are unavailable.

## External Blocks

- GitHub push requires GitHub CLI or a configured remote/token.
- Render deployment requires Render account authentication or dashboard access.
- Vapi assistant creation and live call testing require Vapi API key, assistant/phone configuration, and phone/trial access.
- MySQL integration testing requires a local, Docker, or remote MySQL-compatible database.
