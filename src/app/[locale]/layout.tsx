// src/app/[locale]/layout.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import "../globals.css";
import { Inter } from "next/font/google";
import Providers from "@/app/providers";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import type { ReactNode } from "react";
import {Analytics} from "@vercel/analytics/next";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

type Props = {
    children: ReactNode;
    params: Promise<{ locale: string }>;
};

function isValidLocale(locale: string): locale is (typeof routing.locales)[number] {
    return routing.locales.includes(locale as any);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;

    if (!isValidLocale(locale)) {
        notFound();
    }

    const t = await getTranslations({ locale, namespace: "Meta" });

    return {
        title: t("title"),
        description: t("description"),
        metadataBase: new URL("https://finance-mirror.vercel.app"),
        alternates: {
            canonical: `/${locale}`,
            languages: {
                en: "/en",
                uk: "/uk",
                "x-default": "/en",
            },
        },
        openGraph: {
            title: t("title"),
            description: t("description"),
            url: `https://finance-mirror.vercel.app/${locale}`,
            siteName: "FinanceMirror",
            locale: locale === "uk" ? "uk_UA" : "en_US",
            type: "website",
            images: ["/FinanceMirror_Logo.png"],
        },
        twitter: {
            card: "summary_large_image",
            title: t("title"),
            description: t("description"),
        },
    };
}

export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
    const { locale } = await params;

    if (!isValidLocale(locale)) {
        notFound();
    }

    setRequestLocale(locale);
    const messages = await getMessages();

    return (
        <html lang={locale} className={`${inter.variable} h-full antialiased`}>
        <body className="min-h-full flex flex-col">
        <NextIntlClientProvider messages={messages}>
            <Providers>{children}</Providers>
        </NextIntlClientProvider>
        <Analytics />
        </body>
        </html>
    );
}