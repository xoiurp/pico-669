import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { CartProvider } from "../context/CartContext";
import { AuthProvider } from "../context/AuthContext";
import ConditionalHeader from "../components/layout/ConditionalHeader";
import Footer from "@/components/ab/Footer";
import GlobalCheckoutInterceptor from "@/components/checkout/GlobalCheckoutInterceptor";
import PageTransition from "../components/layout/PageTransition";
import SearchDrawer from "@/components/ab/SearchDrawer";
import CartSheet from "@/components/cart/CartSheet";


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
  title: "PICO",
  description: "PICO - Sua loja online com os melhores produtos.",
  icons: {
    icon: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${selecta.variable} ${moderat.variable} antialiased`}
    >
      <body>
        <AuthProvider>
          <CartProvider>
            <div className="flex flex-col min-h-screen">
              <ConditionalHeader />
              {/* Mount global interceptor to capture checkout clicks across the app */}
              <GlobalCheckoutInterceptor />
              <main className="flex-grow">
                <PageTransition>{children}</PageTransition>
              </main>
              <Footer />
            </div>
            {/* about:blank overlays + existing shopmi cart drawer (mounted at the
                layout level so they work regardless of the current header) */}
            <SearchDrawer />
            <CartSheet />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
