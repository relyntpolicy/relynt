import { Footer, Layout, Navbar } from "nextra-theme-docs";
import { Head } from "nextra/components";
import { getPageMap } from "nextra/page-map";
import "nextra-theme-docs/style.css";
import "./theme.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Relynt Docs",
    template: "%s – Relynt Docs",
  },
  description:
    "Authorization, approvals, and signed receipts for AI agent write actions.",
};

const logo = (
  <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
    <img
      src="/images/logo-favicon.svg"
      alt=""
      width={28}
      height={28}
    />
    <span style={{ fontWeight: 700, fontSize: "1.1rem" }}>Relynt Docs</span>
  </span>
);

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <Head>
        <link rel="icon" href="/images/logo-favicon.svg" />
      </Head>
      <body>
        <Layout
          pageMap={await (async () => {
            const root = await getPageMap();
            const docsFolder = Array.isArray(root) && root.find((item) => "name" in item && item.name === "docs");
            return docsFolder && "children" in docsFolder ? docsFolder.children : root;
          })()}
          docsRepositoryBase="https://github.com/relynt-ai/relynt/tree/main/docs"
          sidebar={{ defaultMenuCollapseLevel: 1 }}
          editLink="Edit this page on GitHub"
          feedback={{ content: null }}
        >
          <Navbar logo={logo} />
          {children}
          <Footer>
            <span>
              {new Date().getFullYear()} Relynt. All rights reserved.
            </span>
          </Footer>
        </Layout>
      </body>
    </html>
  );
}
