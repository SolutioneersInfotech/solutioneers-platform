import Platform from "@/components/Platform";
import ArticleCards from "@/components/ArticleCards";
export const dynamic = "force-dynamic";
export const metadata = { alternates: { canonical: "/" } };
export default function Home() {
  const onlineContactAvailable = Boolean(
    process.env.MONGODB_URI ||
    process.env.RESEND_API_KEY ||
    process.env.NEXT_PUBLIC_CONTACT_ENDPOINT,
  );
  return (
    <Platform
      onlineContactAvailable={onlineContactAvailable}
      articlePreview={<ArticleCards limit={3} />}
    />
  );
}
