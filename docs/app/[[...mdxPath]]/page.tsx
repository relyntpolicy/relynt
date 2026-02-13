import { generateStaticParamsFor, importPage } from "nextra/pages";
import { useMDXComponents as getMDXComponents } from "../../mdx-components";

const BASE_PATH_SEGMENT = "docs";

/** Strip basePath segment so Nextra gets content-relative path (e.g. ['quickstart'] not ['docs', 'quickstart']). */
function getMdxPath(segments: string[] | undefined): string[] {
  const raw = segments?.filter(Boolean) ?? [];
  return raw[0] === BASE_PATH_SEGMENT ? raw.slice(1) : raw;
}

export const generateStaticParams = generateStaticParamsFor("mdxPath");

export async function generateMetadata(props: {
  params: Promise<{ mdxPath?: string[] }>;
}) {
  const params = await props.params;
  const { metadata } = await importPage(getMdxPath(params.mdxPath));
  return metadata;
}

const Wrapper = getMDXComponents().wrapper;

export default async function Page(props: {
  params: Promise<{ mdxPath?: string[] }>;
}) {
  const params = await props.params;
  const { default: MDXContent, toc, metadata, sourceCode } =
    await importPage(getMdxPath(params.mdxPath));
  return (
    <Wrapper toc={toc} metadata={metadata} sourceCode={sourceCode}>
      <MDXContent {...props} params={params} />
    </Wrapper>
  );
}
