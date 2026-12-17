# AI Usage Log

One row per significant AI interaction. Keep it updated as you work.

| Date | Tool | Task | Prompt | Output summary | What was wrong or missing | What I changed |
|------|------|------|--------|----------------|---------------------------|----------------|
| 2026-12-17 | [Tool name] | Project planning and stack choice | "Make a workflow and stack for my code judge project" | Suggested stack, 8-step workflow, architecture | Suggested EmailJS earlier idea was rejected: rubric needs SMTP + Mailpit, not browser-side email | Used aiosmtplib + Mailpit instead |

## Required by the rubric (fill in as you go)
- [ ] At least 5 real examples of wrong / insecure / hallucinated AI code, and how you fixed them
- [ ] Comparison of at least 2 AI tools on the same task
- [ ] Evolution of the AI judge prompt (v1, v2, v3) with results