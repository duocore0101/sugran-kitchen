import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Toaster } from "sonner";
import { CartProvider } from "@/context/CartContext";

const inter = Inter({ subsets: ["latin"], variable: '--font-inter' });
const playfair = Playfair_Display({ subsets: ["latin"], variable: '--font-playfair' });

export const metadata: Metadata = {
  title: "Sugran Kitchen | Premium Culinary Experience",
  description: "Exquisite gourmet food, delivered with elegance.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${playfair.variable} font-sans min-h-screen flex flex-col bg-white text-gray-900`}>
        <CartProvider>
          <Navbar />
          <main className="flex-grow pt-[84px]">
            {children}
          </main>
          <Footer />
          <Toaster position="top-center" richColors theme="light" />
        </CartProvider>
      </body>
    </html>
  );
}
