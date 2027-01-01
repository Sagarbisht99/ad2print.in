import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["mongoose"],
  async redirects() {
    return [
      { source: "/categories/matrimonial", destination: "/?enquiry=matrimonial", permanent: true },
      { source: "/matrimonial", destination: "/?enquiry=matrimonial", permanent: false },
      { source: "/matrimonial/book", destination: "/?enquiry=matrimonial", permanent: false },
      { source: "/categories/change-of-name", destination: "/change-name", permanent: true },
      { source: "/change-my-name", destination: "/change-name", permanent: false },
      { source: "/name-change", destination: "/change-name", permanent: true },
      { source: "/name-change/:path*", destination: "/change-name/:path*", permanent: true },
      { source: "/categories/obituary", destination: "/obituary", permanent: true },
      { source: "/categories/property", destination: "/property", permanent: true },
      { source: "/categories/lost-and-found", destination: "/lost-and-found", permanent: true },
      { source: "/newspaper-classified", destination: "/categories", permanent: true },
      { source: "/newspaper-classified/:path*", destination: "/categories", permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.releasemyad.com",
        pathname: "/newspaper-logo/**",
      },
      {
        protocol: "https",
        hostname: "www.releasemyad.com",
        pathname: "/assets/microsite/assets/news-samples/**",
      },
      {
        protocol: "https",
        hostname: "i.pinimg.com",
      },
    ],
  },
};

export default nextConfig;