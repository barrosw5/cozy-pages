import type { Metadata, Viewport } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Geist, Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { PwaManager } from "@/components/pwa/PwaManager";
import { Toast } from "@/components/shared/Toast";
import { WriteErrorNotice } from "@/components/shared/WriteErrorNotice";
import { AuthProvider } from "@/hooks/useAuth";
import { GenresProvider } from "@/hooks/useGenres";
import { routing } from "@/i18n/routing";
import { SkyProvider } from "@/hooks/useSky";
import { siteUrl } from "@/lib/site";
import { skyInitScript } from "@/lib/sky";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** The colour of the browser bar, and the phone's own, while the app is open: the paper of the day theme. */
export const viewport: Viewport = { themeColor: "#f6f0e4" };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    metadataBase: new URL(siteUrl),
    // The icon for the iPhone home screen, and the app title there.
    icons: { apple: "/icons/apple-touch-icon.png" },
    appleWebApp: {
      capable: true,
      title: "Cozypages",
      statusBarStyle: "default",
    },
    title: t("title"),
    description: t("description"),
  };
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <html
      lang={locale}
      // Next leaves the smooth scroll of the CSS alone when it changes page, so a link inside a page glides.
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      // The head script sets the time-of-day colours before React loads.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: skyInitScript() }} />
      </head>
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider>
          <SkyProvider>
            <AuthProvider>
              <GenresProvider>
                {children}
                <WriteErrorNotice />
                <Toast />
                <PwaManager />
              </GenresProvider>
            </AuthProvider>
          </SkyProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
