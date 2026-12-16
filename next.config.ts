import type { NextConfig } from "next";
import path from "path";
import withPWA from "@ducanh2912/next-pwa";

function buildApiUrlPattern(rawUrl?: string): RegExp | null {
  if (rawUrl === undefined) return null;

  let apiUrl: URL;
  try {
    apiUrl = new URL(rawUrl.trim());
  } catch {
    throw new Error("NEXT_PUBLIC_API_BASE_URL에 절대 HTTP(S) URL을 설정해 주세요.");
  }

  if (apiUrl.protocol !== "https:" && apiUrl.protocol !== "http:") {
    throw new Error("NEXT_PUBLIC_API_BASE_URL에 절대 HTTP(S) URL을 설정해 주세요.");
  }

  const prefix = `${apiUrl.origin}${apiUrl.pathname.replace(/\/+$/, "")}`;
  return new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:/|\\?|$)`);
}

const apiUrlPattern = buildApiUrlPattern(process.env.NEXT_PUBLIC_API_BASE_URL);

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "*.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "belog-storage.s3.ap-northeast-2.amazonaws.com",
      },
    ],
  },
};

export default withPWA({
  dest: "public",
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  reloadOnOnline: true,
  customWorkerPrefix: "swe-worker",
  extendDefaultRuntimeCaching: true,
  workboxOptions: {
    runtimeCaching: [
      ...(apiUrlPattern
        ? [
            {
              urlPattern: apiUrlPattern,
              handler: "NetworkOnly" as const,
              options: { fetchOptions: { cache: "no-store" as const } },
            },
          ]
        : []),
      {
        urlPattern: ({ request, url, sameOrigin }) =>
          request.headers.has("Authorization") ||
          (sameOrigin && url.pathname.startsWith("/api/")),
        handler: "NetworkOnly",
        options: { fetchOptions: { cache: "no-store" } },
      },
    ],
  },
  disable: process.env.NODE_ENV === "development",
})(nextConfig);
