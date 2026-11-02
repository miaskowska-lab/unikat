import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { getLocale } from "@/lib/i18n";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Unikat",
  description: "Twój plan aplikacji na studia za granicą.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#f7f6f1" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${poppins.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
