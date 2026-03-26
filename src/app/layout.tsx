import "./globals.css";
import type { Metadata } from "next";
import ThemeProvider from "@/components/theme-provider";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Invoice SaaS",
  description: "Modern invoicing dashboard",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen">
        <ThemeProvider>
          {children}
          <Toaster
            position="top-right"
            richColors
            closeButton
            toastOptions={{
              duration: 3500,
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
