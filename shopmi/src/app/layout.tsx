import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { CartProvider } from "../context/CartContext";
import { AuthProvider } from "../context/AuthContext";
import ConditionalHeader from "../components/layout/ConditionalHeader";
import Footer from "@/components/ab/Footer";
import PageTransition from "../components/layout/PageTransition";
import SearchDrawer from "@/components/ab/SearchDrawer";
import CartSheet from "@/components/cart/CartSheet";
import { brand } from "@/brand";
import { getContent } from "@/lib/content";
import { defaultHeader } from "@/data/home";
import type { HeaderContent, SiteSettings } from "@/types/storefront";
import { defaultSettings } from "@/data/settings";
import { ThemeStyle, WhatsAppButton } from "@/components/ab/SiteExtras";
import MetaPixel from "@/components/MetaPixel";


// Body / UI / nav font (about:blank)
const selecta = localFont({
  src: "../../public/fonts/Selecta-Regular.woff2",
  variable: "--font-selecta",
  weight: "400",
  display: "swap",
});

// Headings / product names / logo wordmark (ships Bold only)
const moderat = localFont({
  src: "../../public/fonts/Moderat-Bold.woff2",
  variable: "--font-moderat",
  weight: "700",
  display: "swap",
});

export const metadata: Metadata = {
  title: brand.name,
  description: `${brand.name} - ${brand.description}`,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Navegação publicada pelo admin (chave "header"); sem publicação, o padrão do código.
  const header = await getContent<HeaderContent>("header", defaultHeader);
  const settings = await getContent<SiteSettings>("settings", defaultSettings);
  return (
    <html
      lang="pt-BR"
      className={`${selecta.variable} ${moderat.variable} antialiased`}
    >
      <body>
        <MetaPixel />
        <ThemeStyle colors={settings.colors} />
        <AuthProvider>
          <CartProvider>
            <div className="flex flex-col min-h-screen">
              <ConditionalHeader content={header} />
              <main className="flex-grow">
                <PageTransition>{children}</PageTransition>
              </main>
              <Footer />
            </div>
            {/* about:blank overlays + cart drawer (mounted at the
                layout level so they work regardless of the current header) */}
            <SearchDrawer />
            <CartSheet />
            <WhatsAppButton whatsapp={settings.whatsapp} />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
