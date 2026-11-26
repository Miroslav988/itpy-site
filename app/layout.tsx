import type { Metadata, Viewport } from "next";
import { Caveat, Onest } from "next/font/google";
import { BookingProvider } from "./booking/Booking";
import CookieConsent from "./CookieConsent";
import { defaultImage } from "./seo";
import { siteOrigin } from "./site";
import "./globals.css";

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin", "cyrillic"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin", "cyrillic"],
});

const title = "ITPY — информатика, которую понимаешь";
const description =
  "Онлайн-подготовка к ЕГЭ по информатике с Ильёй Андриановым: занятия в паре, вебинары и курсы на Stepik. Бесплатное пробное занятие.";

export const viewport: Viewport = {
  themeColor: "#12141a",
};

export async function generateMetadata(): Promise<Metadata> {
  const origin = await siteOrigin();
  const socialImage = `${origin}${defaultImage.src}`;

  return {
    metadataBase: new URL(origin),
    title,
    description,
    icons: {
      icon: "/favicon.svg",
      apple: "/apple-touch-icon.png",
    },
    openGraph: {
      type: "website",
      locale: "ru_RU",
      siteName: "ITPY",
      title,
      description,
      images: [{ url: socialImage, width: defaultImage.width, height: defaultImage.height, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [socialImage],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className={`${onest.variable} ${caveat.variable}`}>
        <BookingProvider>{children}</BookingProvider>
        <CookieConsent />
      </body>
    </html>
  );
}
