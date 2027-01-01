# Solutioneers website

Next.js marketing website for Solutioneers, covering business registration in India, branding, marketing, web development, and custom enterprise software.

## Development

```sh
npm install
npm run dev
```

Open http://localhost:3000. Run `npm run build` for a production build and `npm start` to serve it.

## Configuration

Set these in `.env.local`, then restart development or rebuild production:

| Variable                       | Purpose                                                                                             |
| ------------------------------ | --------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_BIZWAPP_URL`      | Official HTTPS destination for Bizwapp                                                              |
| `NEXT_PUBLIC_TRADEASTRA_URL`   | Official HTTPS destination for TradeAstra                                                           |
| `NEXT_PUBLIC_TELEAI_URL`       | Official HTTPS destination for TeleAI                                                               |
| `NEXT_PUBLIC_MARKETPLACE_URL`  | Official HTTPS destination for Solutioneers MarketPlace                                             |
| `NEXT_PUBLIC_CONTACT_ENDPOINT` | Optional contact endpoint in the separate service repository; defaults to `/api/contact`            |
| `MONGODB_URI`                  | Optional: stores enquiries in MongoDB                                                               |
| `RESEND_API_KEY`               | Optional: sends enquiries to the notification recipient through Resend                              |
| `RESEND_FROM_EMAIL`            | Optional: sender on a verified Resend domain; defaults to `Solutioneers <no-reply@solutioneers.in>` |
| `ADMIN_EMAIL`                  | Notification recipient; existing default is `connect@solutioneers.in`                               |
| `GEMINI_API_KEY`               | Optional: enables live LLM responses for Sol (`/api/chat`) via Gemini (default `gemini-2.5-flash`)  |
| `OPENAI_API_KEY`               | Optional: alternative LLM provider for Sol (`/api/chat`, default `gpt-4o-mini`)                     |

Resend requires the sender domain to be added and DNS-verified in the account owning the API key. An unverified domain returns `EMAIL_DOMAIN_NOT_VERIFIED` (HTTP 503) from the contact endpoint; the form preserves visitor input and offers direct email.

The website assistant (**Sol**) is an AI Growth Architect embedded in the Hero and floating chat widget (`/api/chat`). When `GEMINI_API_KEY` or `OPENAI_API_KEY` is configured on the server, Sol runs LLM-powered customer discovery and generates a project brief for one-click handoff into the enquiry form; without an API key it gracefully falls back to a local consultative guide. Conversations stay in tab memory until reset or reload.

Product URLs are deliberately not guessed. Until configured, each product offers an email enquiry link. Public environment variables are included in the browser bundle: never put credentials in them.

The optional external endpoint must accept POST JSON with `name`, `email`, `company`, `service`, `budget`, and `message`, return `{ "success": true }` on success, and allow the website origin through CORS. Existing service enum values are preserved; business registration and ERP/CRM requests use `other` with the selected service included in the message.

The website builds without service credentials. Online enquiry delivery requires at least one configured channel: MongoDB storage or Resend email delivery. When neither is configured, the form says so up front and prepares an email draft instead of making an unsuccessful API request. The visitor must send that draft from their email app. When both channels are configured, one can succeed if the other fails; a successful email is never treated as a failed submission because database storage failed. The form preserves input on errors.

## Article studio and administration

Open `/studio` to sign in, write, preview, save drafts, and submit articles. Anyone with a verified email can become a contributor. Open `/admin` for the administrator review queue. Administrators can approve and publish, request changes with feedback, edit drafts, and unpublish articles. The Articles page links to the studio.

Configure these server-only variables in local development and your production hosting environment:

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | Required persistent database for accounts, sessions, drafts, published articles, and rate limits |
| `RESEND_API_KEY` | Required to deliver sign-in codes |
| `RESEND_FROM_EMAIL` | Sender on a verified Resend domain; the existing default is used if omitted |
| `ARTICLE_AUTH_SECRET` | Required random secret of at least 32 characters; generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `ARTICLE_ADMIN_EMAILS` | Comma-separated administrator email addresses; no default administrator is granted |
| `ARTICLE_SITE_URL` | Production origin, e.g. `https://solutioneers.in`; omit locally to use the request origin |
| `MONGODB_DNS_SERVERS` | Optional comma-separated DNS server IP addresses, only for networks where Node cannot resolve MongoDB SRV records; omit when normal DNS works |

Keep these values out of `NEXT_PUBLIC_*` variables and source control. Restart after changing local environment variables; redeploy after changing production configuration. Use HTTPS in production: session cookies are Secure, HttpOnly, SameSite=Lax and expire after seven days. Login codes expire after ten minutes, allow five attempts, and are consumed once. The database stores hashed session tokens and keyed code digests, not raw credentials. Email-code requests are limited per address and globally across server instances. The MongoDB user needs permission to create collections and indexes, including TTL and unique indexes. Admin access is derived on every authenticated request from the server allowlist, so removing an email revokes that role without waiting for the session to expire.

Initial setup:

1. Configure the variables above, including the actual administrator email address.
2. Visit `/admin`, enter your name and authorised email, and verify the code from your inbox. No password or manual user database entry is needed.
3. Click **Import existing website articles** once, then choose **All statuses** to manage the three existing articles. Import is idempotent and never overwrites edits. Their current URLs and published content are preserved.

Existing articles in [src/content/articles.json](src/content/articles.json) remain public until imported; after import, the database controls publication and unpublishing. New contributions are stored in MongoDB. Approving an article makes it available immediately on the homepage, article index, individual URL, and sitemap without a rebuild. Drafts and pending submissions never appear publicly. **Start a revision** keeps the approved version live while the edited version is reviewed. Withdrawing a pending submission makes it editable again. A rejection returns the article to its author with feedback. Deletion is limited to unpublished drafts; unpublish first to remove a live article.

Use **Save draft** before leaving the editor; unsaved text is kept in the current tab only. Concurrent edits are protected with version checks: if another session changed the article, reload the list before retrying. Content supports headings and plain-text paragraphs; HTML is escaped rather than executed. Each published article includes canonical, description, Open Graph and Article structured metadata. Private studio/admin pages are noindex. The public domain remains `https://solutioneers.in`.

Run `node --test tests/contact.test.cjs tests/editorial.test.cjs` for isolated regression checks. These do not send emails or write to the production database.

Service and industry navigation and detail pages are driven by [src/lib/offerings.ts](src/lib/offerings.ts). Menus support desktop click/keyboard interaction and expandable navigation on phones.

## Enquiry delivery

The contact endpoint responds after Resend accepts the main notification. Confirmation email and optional MongoDB archival run through Next.js `after()`, so a slow secondary operation does not hold up a confirmed submission. Database-only delivery still waits for a successful save. The browser allows 65 seconds (the endpoint duration is 60 seconds) and describes network timeouts as unconfirmed delivery rather than asserting the enquiry was lost.

Identical retries in the same page reuse a submission ID for Resend idempotency. This is not permanent deduplication: reloading the page starts a new submission, and provider idempotency retention applies. External contact services should accept or ignore the additional `submissionId` field.

Run `node --test tests/contact.test.cjs` for isolated delivery regression checks; these do not send real email. Redeploy the website to apply these changes to production.

## Main files

- [Page composition and interactions](src/components/Platform.tsx)
- [Responsive styles](src/app/globals.scss)
- [Product configuration](src/lib/products.ts)
- [Page metadata](src/app/layout.tsx)

The design takes direction from SumCircle's dark palette, prominent typography, and service-led structure while using Solutioneers-specific content. Fonts are served locally. Animations respect reduced-motion preferences. No client claims, testimonials, or product capabilities are invented.
