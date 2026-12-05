import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const BASE_URL = "https://www.hawkeyevision1.in";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/admin/*",
          "/profile",
          "/cart",
          "/orders",
          "/active-orders",
        ],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
