# Security Policy

## Supported versions

We release security updates for the current major version. We recommend running the latest release.

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Reporting a vulnerability

If you discover a security vulnerability in this project, please report it responsibly.

**Do not** open a public GitHub issue for security-sensitive bugs.

**Do:**

1. **Email** the maintainers (e.g. via the contact method listed on the project or [vibez.lol/support](https://vibez.lol/support)) with:
   - A clear description of the vulnerability
   - Steps to reproduce
   - Possible impact (e.g. data exposure, privilege escalation)
   - Your environment (browser, OS, deployment) if relevant

2. Allow a reasonable time for a fix (e.g. 90 days) before any public disclosure.

We will acknowledge your report and work on a fix. We appreciate your help in keeping the project and its users safe.

## Security-related configuration

- **Secrets:** Never commit `.env` or real API keys, tokens, or passwords. Use [.env.example](.env.example) as a reference and keep production secrets in your environment or secret manager.
- **Dependencies:** Run `npm audit` (or `bun audit`) and address critical/high issues. We use Dependabot for dependency updates where the repo is hosted on GitHub.

Thank you for helping us maintain a secure project.
