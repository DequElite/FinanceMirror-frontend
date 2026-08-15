import type { MetadataRoute } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_URL;

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: "*",
            allow: ["/"],
            disallow: [
                "/*/login",
                "/*/signup",
                "/*/forgot-password",
                "/*/reset-password",
                "/*/verify",
                "/*/dashboard",
            ],
        },
        sitemap: `${BASE_URL}/sitemap.xml`,
    };
}