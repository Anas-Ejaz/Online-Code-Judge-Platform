# Project Context: Online Code Judge

Teachers publish coding problems, students solve them in the browser, a sandboxed engine judges the code, and an AI judge reviews it too.

## Stack
- Frontend: Next.js, Monaco editor, Tailwind
- Backend: FastAPI, SQLAlchemy, Alembic, Pydantic
- Database: PostgreSQL (postgres:16 in docker compose)
- Worker: separate Python service, runs student code in disposable Docker containers
- Queue: submissions table in Postgres, SELECT ... FOR UPDATE SKIP LOCKED
- Email: aiosmtplib from the backend to Mailpit
- AI: Gemini (Groq fallback) behind an LLMClient class, prompts in /prompts

## Roles
admin, teacher, student. Access control is enforced on the server.

## Hard rules
- Everything starts with `docker compose up`.
- No secrets in the repo. Use .env and .env.example.
- Hidden test inputs/outputs NEVER reach students, the sandbox, or the AI provider.
- The backend has no Docker socket access. Only the worker does, via a restricted proxy.
- Sandbox: no network, read-only filesystem, non-root, all capabilities dropped, CPU/memory/pid limits, killed after each run.
- No hard-coded default passwords.

## Coding rules
- Type hints, small functions, pytest tests for everything.
- One branch per task, merge through pull requests, partner reviews.