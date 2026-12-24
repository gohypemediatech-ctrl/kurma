import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin", "/api/", "/checkout", "/checkout-gift",
        "/login", "/signup", "/register", "/wishlist",
        "/track-order", "/search",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
