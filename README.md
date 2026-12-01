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

Resend requires the sender domain to be added and DNS-verified in the account owning the API key. An unverified domain returns `EMAIL_DOMAIN_NOT_VERIFIED` (HTTP 503) from the contact endpoint; the form preserves visitor input and offers direct email.

The website chatbot is a local automated service guide with suggested topics, typed questions, and a handoff to the enquiry form. It uses curated service answers, not an external AI model. Conversations stay in tab memory until reset or reload; handoff copies the latest questions into the form for review before submission.

Product URLs are deliberately not guessed. Until configured, each product offers an email enquiry link. Public environment variables are included in the browser bundle: never put credentials in them.

The optional external endpoint must accept POST JSON with `name`, `email`, `company`, `service`, `budget`, and `message`, return `{ "success": true }` on success, and allow the website origin through CORS. Existing service enum values are preserved; business registration and ERP/CRM requests use `other` with the selected service included in the message.

The website builds without service credentials. Online enquiry delivery requires at least one configured channel: MongoDB storage or Resend email delivery. When neither is configured, the form says so up front and prepares an email draft instead of making an unsuccessful API request. The visitor must send that draft from their email app. When both channels are configured, one can succeed if the other fails; a successful email is never treated as a failed submission because database storage failed. The form preserves input on errors.

## Source

- [Page composition and interactions](src/components/Platform.tsx)
- [Responsive styles](src/app/globals.scss)
- [Product configuration](src/lib/products.ts)
- [Page metadata](src/app/layout.tsx)

The design takes direction from SumCircle's dark palette, prominent typography, and service-led structure while using Solutioneers-specific content. Fonts are served locally. Animations respect reduced-motion preferences. No client claims, testimonials, or product capabilities are invented.
