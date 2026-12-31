# AgroSphere Web AI guide

[Repository instructions](../AGENTS.md) · [Application source](../app/)

Use this guide with any coding assistant. Each topic links to the source files behind the guidance. The user’s explicit preferences take priority over inconsistent examples.

## Project

| Task | Read first |
| --- | --- |
| Find the right page, template, store or API client | [Application map](notes/application.md) |
| Configure Axios, login, session restoration or logout | [Sanctum SPA authentication](notes/authentication.md) |
| Create or change a Vue component | [Vue conventions](notes/conventions.md) |
| Name files, classes, fields, methods or types | [Naming](notes/naming.md) |
| Check incomplete implementations | [Review findings](notes/findings.md) |

## Forms

| Task | Read first |
| --- | --- |
| Build a form or bind fields | [Form handling](notes/forms.md) |
| Add a field wrapper or validation rule | [Fields and validation](notes/validation.md) |
| Submit a request and handle loading, success or errors | [Submission and feedback](notes/submission.md) |
| Retain values across steps or bind nested addresses | [Multi-step forms](notes/multistep.md) |

## Maintaining the guide

- Update the existing topic when a preference changes. For a new topic, create a Markdown file under [notes](notes/), add it to this index and link back here.
- Label explicit user preferences separately from patterns inferred from source. Link to a representative file using a relative path so the guide works across machines.
- Put temporary gaps in [review findings](notes/findings.md). Date the observation, state how it was checked and remove or revise it when resolved.
- Check links after moving files. Keep credentials, personal data and local environment values out of examples.
