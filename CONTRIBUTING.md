# Contributing to Librelinks (Vibez)

If this repo is under your GitHub account, replace `YOUR_ORG` in issue/discussion links with your GitHub org or username.

Thank you for your interest in contributing. We welcome bug reports, feature ideas, and pull requests.

## Code of conduct

This project adheres to the [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md). By participating, you agree to uphold it.

## How to contribute

### Reporting bugs

- Use the [Bug report](https://github.com/YOUR_ORG/librelinks/issues/new?template=bug.yml) issue template.
- Include steps to reproduce, your environment (browser/OS), and any screenshots if relevant.
- Search existing issues first to avoid duplicates.

### Suggesting features

- Use the [Feature request](https://github.com/YOUR_ORG/librelinks/issues/new?template=feature.yml) issue template.
- Describe the feature clearly and why it would be useful.

### Pull requests

1. **Fork the repo** and create a branch from `master` (e.g. `fix/typo-readme` or `feat/optional-thing`).
2. **Set up locally** — see [README — Local development](README.md#local-development) (clone, install, copy `.env.example` to `.env`, run `npm run dev`).
3. **Make your changes** — follow the existing code style (ESLint + Prettier; run `npm run lint`).
4. **Test** — run `npm run build` to ensure the project builds.
5. **Commit** — use clear messages (e.g. "Fix typo in README", "Add CONTRIBUTING.md"). We use [lint-staged](https://github.com/okonet/lint-staged) on commit; Husky will run the hooks.
6. **Open a PR** — use the [pull request template](.github/pull_request_template.md). Link any related issue with `Closes #123`.
7. **Wait for review** — maintainers will review when they can.

We may ask for changes before merging. Once approved, a maintainer will merge your PR.

## Development setup

- **Node:** Use a current LTS version (e.g. Node 18+).
- **Package manager:** `npm` is used in the README; `bun` is also supported (e.g. `bun install`, `bun run dev`).
- **Database:** You need a database (see [README — Environment variables](README.md#environment-variables)). For local dev, SQL Server (e.g. Azure or local) is expected; Prisma schema is in `prisma/schema.prisma`.
- **Linting / formatting:** `npm run lint`; Prettier is applied via lint-staged on commit.

## Scope

- **In scope:** Bug fixes, docs, accessibility, performance, and features that align with the project’s goals (link-in-bio, creator tools, privacy-first).
- **Out of scope:** Changing the license, removing attribution, or breaking the core product for existing users without discussion.

## Questions

- Open a [Discussion](https://github.com/YOUR_ORG/librelinks/discussions) for questions or ideas.
- For security issues, see [SECURITY.md](SECURITY.md).

Thanks for contributing.
