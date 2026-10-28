import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://unikatedu.com"),
  alternates: { canonical: "/", languages: { pl: "/", en: "/en" } },
  title: "Unikat: dostań się na wymarzone studia za granicą",
  description:
    "Pomagamy uczniom z Polski dostać się na studia w USA, Kanadzie i Europie: wybór uczelni, eseje, stypendia, terminy. Umów darmową konsultację, odpowiadamy w 24 godziny.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" className={`${poppins.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
