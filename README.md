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

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_BIZWAPP_URL` | Official HTTPS destination for Bizwapp |
| `NEXT_PUBLIC_TRADEASTRA_URL` | Official HTTPS destination for TradeAstra |
| `NEXT_PUBLIC_TELEAI_URL` | Official HTTPS destination for TeleAI |
| `NEXT_PUBLIC_MARKETPLACE_URL` | Official HTTPS destination for Solutioneers MarketPlace |
| `NEXT_PUBLIC_CONTACT_ENDPOINT` | Optional contact endpoint in the separate service repository; defaults to `/api/contact` |
| `MONGODB_URI` | Required at runtime by the existing local contact API |
| `RESEND_API_KEY` | Required for contact email notifications |
| `ADMIN_EMAIL` | Notification recipient; existing default is `connect@solutioneers.in` |

Product URLs are deliberately not guessed. Until configured, each product offers an email enquiry link. Public environment variables are included in the browser bundle: never put credentials in them.

The optional external endpoint must accept POST JSON with `name`, `email`, `company`, `service`, `budget`, and `message`, return `{ "success": true }` on success, and allow the website origin through CORS. Existing service enum values are preserved; business registration and ERP/CRM requests use `other` with the selected service included in the message.

The website builds without service credentials. Live enquiry delivery requires database and email configuration; a successful database save does not guarantee email delivery. The form preserves input on errors and offers direct email as a fallback.

## Source

- [Page composition and interactions](src/components/Platform.tsx)
- [Responsive styles](src/app/globals.scss)
- [Product configuration](src/lib/products.ts)
- [Page metadata](src/app/layout.tsx)

The design takes direction from SumCircle's dark palette, prominent typography, and service-led structure while using Solutioneers-specific content. Fonts are served locally. Animations respect reduced-motion preferences. No client claims, testimonials, or product capabilities are invented.
