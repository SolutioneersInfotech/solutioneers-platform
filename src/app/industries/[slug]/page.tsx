import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { industries } from "@/lib/offerings";
import OfferingPage from "@/components/OfferingPage";
export const dynamicParams = false;
export function generateStaticParams() {
  return industries.map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = industries.find((entry) => entry.slug === slug);
  if (!item) return {};
  return {
    title: `${item.title} | Solutioneers`,
    description: item.description,
    alternates: { canonical: `/industries/${slug}` },
  };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const item = industries.find((entry) => entry.slug === slug);
  if (!item) notFound();
  return <OfferingPage {...item} kind="Industries" />;
}
