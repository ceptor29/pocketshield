# Contributing to PocketShield

Thanks for your interest in contributing! This project follows an open contribution model. Please read this guide before opening an issue or pull request.

## Getting started

1. Fork the repo and clone your fork.
2. Start the app (no dependencies to install):
   ```bash
   cd app
   node server.js
   ```
   Open http://localhost:3000.

## Before you start

- Open an [issue](https://github.com/ceptor29/pocketshield/issues) describing the bug or feature so we know what you are working on.
- Keep changes focused: one logical change per PR.

## Development workflow

- The bot logic lives in `app/lib/` (`bot.js`, `scam.js`, `redact.js`, `breach.js`, `store.js`); the chat UI is `app/public/index.html`.
- Bot copy is editable in `config/bot-copy.json`; redaction rules in `config/redaction-rules.json`; scam lexicon in `schema/scam-lexicon.csv`.
- Run a quick check before pushing:
  ```bash
  cd app
  node server.js        # then exercise the chat at http://localhost:3000
  ```
- The plan documents in the repo root are the source of truth for product direction.

## Commit messages

Use conventional, imperative-style commits, e.g.:

- `feat(scam): add courier-lottery lexicon category`
- `fix(redact): don't double-match PAN inside bank numbers`
- `docs: explain demo accounts`

## Pull requests

- Fill out the PR template.
- Link any related issues with `Closes #123`.
- Ensure CI (boot + health check) is green.
- Reviewers may ask for changes; keep the conversation on the PR.

## Reporting bugs

Use the [bug report template](https://github.com/ceptor29/pocketshield/issues/new/choose) and include the browser/Node versions, steps to reproduce, and the message that triggered the issue.

## Security

Read [SECURITY.md](SECURITY.md) before touching data handling. Never log or commit full user message content, OTPs, passwords, or PII beyond what the product explicitly stores.

## Code of conduct

All participants must follow the [Code of Conduct](CODE_OF_CONDUCT.md). Please report unacceptable behavior to the project maintainers.

## Questions

Open a discussion or ask in an issue before making large changes.