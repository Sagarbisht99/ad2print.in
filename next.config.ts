import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["mongoose"],
  async redirects() {
    return [
      { source: "/categories/matrimonial", destination: "/?enquiry=matrimonial", permanent: true },
      { source: "/matrimonial", destination: "/?enquiry=matrimonial", permanent: false },
      { source: "/matrimonial/book", destination: "/?enquiry=matrimonial", permanent: false },
      { source: "/categories/change-of-name", destination: "/?enquiry=change-of-name", permanent: true },
      { source: "/change-my-name", destination: "/?enquiry=change-of-name", permanent: false },
      { source: "/categories/obituary", destination: "/obituary", permanent: true },
      { source: "/categories/property", destination: "/property", permanent: true },
      { source: "/categories/lost-and-found", destination: "/lost-and-found", permanent: true },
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