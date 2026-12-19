import "./globals.css";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import AIAssistant from "@/components/shared/AIAssistant";
import { Toaster } from "sonner";

export const metadata = {
  title: "CaterPro | Premium Catering Services",
  description:
    "Discover premium catering packages and book professional catering services for your special events.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light">
      <body className="min-h-screen bg-white text-gray-900 antialiased">
        <Toaster position="top-right" richColors />

        <Navbar />

        <main className="min-h-screen">{children}</main>

        <Footer />

        <AIAssistant />
      </body>
    </html>
  );
}
