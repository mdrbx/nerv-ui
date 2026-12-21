import { CATALOG_ITEMS } from "../../../lib/catalog";
import { ComponentDetailClient } from "../../../components/ComponentDetailClient";

export function generateStaticParams() {
  return CATALOG_ITEMS.map((item) => ({ slug: item.slug }));
}

export default async function ComponentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ComponentDetailClient slug={slug} />;
}
