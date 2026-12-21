import { notFound } from "next/navigation";
import { EXAMPLE_TEMPLATES, getExampleTemplate } from "../../../lib/examples";
import { ExampleStageClient } from "../../../components/ExampleStageClient";

export function generateStaticParams() {
  return EXAMPLE_TEMPLATES.map((t) => ({ slug: t.slug }));
}

export default async function ExampleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const template = getExampleTemplate(slug);
  if (!template) notFound();
  return <ExampleStageClient template={template} />;
}
