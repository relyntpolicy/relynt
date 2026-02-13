import nextra from "nextra";

const withNextra = nextra({
  contentDirBasePath: "/",
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  async redirects() {
    return [{ source: "/docs", destination: "/", permanent: false }];
  },
};

export default withNextra(nextConfig);
