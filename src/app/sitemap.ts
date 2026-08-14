import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";

const BASE_URL = "https://finance-mirror.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
    return routing.locales.flatMap((locale) => [
        {
            url: `${BASE_URL}/${locale}`,
            lastModified: new Date(),
        },
        {
            url: `${BASE_URL}/${locale}/privacy`,
            lastModified: new Date(),
        },
    ]);
}