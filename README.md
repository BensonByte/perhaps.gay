# Vibez — One link for everything you do!

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Vibez** ([vibez.lol](https://vibez.lol)) is a link-in-bio tool that lets creators connect their audience to their content, socials, store, and more from a single, beautiful page. No subscriptions: start free, then pay once for Pro. That’s it.

**This project is open source.** You can run your own instance, contribute, or use it as a reference. See [Contributing](CONTRIBUTING.md), [Code of Conduct](CODE_OF_CONDUCT.md), and [Security](SECURITY.md).

---

## Features 

- **One link for everything** — Add all your links in one place. Free plan includes 5 links; Pro unlocks unlimited.
- **Custom themes** — Beautiful themes and custom colors so your page looks like you.
- **Real-time analytics** — See who visits, what they click, and where they’re from. Advanced analytics for Pro.
- **Team collaboration** — Invite managers, assistants, or agencies with role-based access (Editor, Admin). No password sharing.
- **Shouts & announcements** — Share updates, posts, and media on your page.
- **Mobile-first** — Optimized for phones, tablets, and desktops.
- **Privacy-first** — Your data stays yours; we don’t sell it.

### Free vs Pro

| Feature           | Free        | Pro ($6.99 one-time)   |
|------------------|-------------|-------------------------|
| Links            | Up to 5     | Unlimited               |
| Themes           | Basic       | Premium + custom       |
| Analytics        | Basic       | Advanced                |
| Team collaboration | —         | ✓                       |
| Remove branding  | —           | ✓                       |
| Support          | Standard    | Priority                |

---

## Tech stack

| Category      | Choice |
|---------------|--------|
| Framework     | [Next.js 16](https://nextjs.org/) (App Router–compatible structure with `pages/`) |
| UI            | [React 18](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/), [Framer Motion](https://www.framer.com/motion/), [Radix UI](https://www.radix-ui.com/) |
| Database      | [Prisma](https://www.prisma.io/) with **PostgreSQL** (e.g. [DigitalOcean Managed Database](https://docs.digitalocean.com/products/databases/)) |
| Auth          | [NextAuth.js](https://next-auth.js.org/) (Google, GitHub, email magic link) |
| Payments      | [Stripe](https://stripe.com/) (one-time Pro purchase) |
| Email         | [Unosend](https://unosend.co/) (REST API + SMTP) |
| Storage       | AWS S3 or Cloudflare R2 (S3-compatible) for images & uploads |
| Analytics     | PostHog, Vercel Analytics; optional Tinybird for custom analytics |
| Notifications | [Sileo](https://sileo.aaryan.design/docs) toasts |

---

## Project structure

| Route / area        | Path / location      | Description |
|---------------------|----------------------|-------------|
| `/`                 | `pages/index.jsx`     | Landing page |
| `/[handle]`         | `pages/[handle].jsx`  | Public user page (e.g. vibez.lol/username) |
| `/admin`            | `pages/admin/`        | User dashboard (links, theme, layout, settings) |
| `/login`, `/register` | `pages/login/`, `pages/register/` | Auth |
| `/onboarding`       | `pages/onboarding/`   | Post-signup flow, Pro upgrade, gift codes |
| `/terms`, `/privacy`| `pages/terms.jsx`, `pages/privacy.jsx` | Legal |
| `/support`          | `pages/support.jsx`   | Support / contact |
| `/internal`         | `pages/internal/`    | Internal admin tools (users, marketing, blog, etc.) |
| API                 | `pages/api/`          | Next.js API routes (auth, links, collaborators, webhooks, etc.) |
| Components         | `components/`         | Layout, shared UI, modals, admin panel, user profile |
| Data & config       | `prisma/schema.prisma`, `lib/`, `utils/constants.js` | DB schema, DB client, email, validation, constants |

---

## Environment variables

Copy `.env.example` to `.env` and fill in your values. **Never commit `.env` or real secrets.**

| Group | Variables |
|-------|-----------|
| **Database** | `DATABASE_URL` (PostgreSQL) |
| **NextAuth** | `NEXTAUTH_URL`, `NEXTAUTH_URL_INTERNAL`, `NEXTAUTH_SECRET`, `NEXTAUTH_JWT_SECRET`, `NEXT_PUBLIC_TRUSTED_HOSTS` |
| **OAuth** | `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET`, `DISCORD_CLIENT_ID` / `DISCORD_CLIENT_SECRET` |
| **Email** | `EMAIL_FROM`, `UNOSEND_API_KEY` |
| **Stripe** | `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_PRICE_ID`, `STRIPE_ONBOARDING_PRICE_ID`, `STRIPE_WEBHOOK_SECRET` |
| **Storage** | AWS: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION` — or R2: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL`, `S3_API`, `R2_TOKEN_VALUE` |
| **Analytics** | `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST` |
| **Support** | `FORMSPREE_ENDPOINT` (contact form) |
| **Internal** | `INTERNAL_API_KEY` (admin / internal API) |

See [`.env.example`](.env.example) for the full list with comments and placeholder values. Use [NextAuth.js](https://next-auth.js.org/) and your providers’ dashboards for OAuth and SMTP setup.

---

## Local development

1. **Clone and install**
   ```bash
   git clone <your-repo-url>
   cd librelinks
   npm install
   ```

2. **Environment**
   - Copy `.env.example` to `.env`.
   - Fill in required vars: `DATABASE_URL` (PostgreSQL), `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_JWT_SECRET`. Add OAuth, email, Stripe, and storage keys as needed (see table above).

3. **Database**
   ```bash
   npx prisma generate
   # Optional: run migrations if you have a DB
   # npx prisma migrate dev
   ```

4. **Run**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

5. **Scripts**
   - `npm run dev` — development server  
   - `npm run build` — production build  
   - `npm run start` — run production build  
   - `npm run lint` — ESLint  

---

## Contributing

We welcome contributions. Please read [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines, then open an issue or pull request. By participating, you agree to our [Code of Conduct](CODE_OF_CONDUCT.md).

---

## Links

- **Product:** [vibez.lol](https://vibez.lol)  
- **Features, pricing, FAQ:** [vibez.lol](https://vibez.lol)  
- **Support:** [vibez.lol/support](https://vibez.lol/support)  
- **Legal:** [Privacy](https://vibez.lol/privacy), [Terms](https://vibez.lol/terms)  

---

## License

This project is licensed under the [MIT License](LICENSE).
