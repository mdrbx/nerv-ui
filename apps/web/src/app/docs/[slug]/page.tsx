import { DocsTopicClient } from "../../../components/DocsTopicClient";

const DOC_SLUGS = [
  "installation",
  "theming",
  "motion-and-sound",
  "post-processing",
  "migration-v2",
];

export function generateStaticParams() {
  return DOC_SLUGS.map((slug) => ({ slug }));
}

export default async function DocsTopicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <DocsTopicClient slug={slug} />;
}
