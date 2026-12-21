import type { Metadata, Viewport } from "next";
// Шрифты локальные, из npm-пакетов Fontsource: сборка, включая Docker,
// не ходит в Google Fonts и воспроизводится без внешней сети.
import "@fontsource/onest/400.css";
import "@fontsource/onest/500.css";
import "@fontsource/onest/600.css";
import "@fontsource/onest/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Кабинет покупателя, AverDoc",
  description:
    "Учебный прототип кабинета покупателя: заявка №853933, статусы обработки и оплаты, позиции, счёт. Данные вымышленные.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false
    }
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
