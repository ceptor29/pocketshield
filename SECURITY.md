# Security Policy

## Supported versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

Pre-release versions (0.x) receive security fixes on the latest release only.

## Reporting a vulnerability

Please do **not** open a public issue for security vulnerabilities.

Report privately by email to the maintainer at **ceptorboss@users.noreply.github.com**, or use GitHub's private vulnerability reporting if enabled on this repository.

Include as much of the following as possible:

- Affected version(s) and component (web chat, scam engine, redaction, breach monitor)
- Steps to reproduce
- Impact and any proof of concept

You should receive an acknowledgment within 3 business days. We will work with you to confirm, patch, and disclose the issue responsibly.

## Security notes for operators

- **Never store full suspicious-message contents, OTPs, or passwords.** Scam checks log matched keywords + risk level only; redaction logs counts only.
- `app/data/` (user records) is excluded from git. Keep runtime data out of backups copied to untrusted storage.
- Every webhook/API input is treated as hostile: validate and sanitize before use.
- This is a local MVP and has not been hardened for production. Do not store sensitive production data yet, and do not expose it to the public internet without a review.