import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Atrio",
  description: "Hotel Management System",
};

/** Keep next-themes storage on dark so hydration never flips back to light. */
const FORCE_DARK_BOOT = `(function(){try{localStorage.setItem("theme","dark");}catch(e){}document.documentElement.classList.add("dark");})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: FORCE_DARK_BOOT }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-dvh antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          forcedTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
          <Toaster
            position="top-right"
            richColors
            closeButton
            toastOptions={{
              classNames: {
                toast:
                  "rounded-lg border border-border/60 shadow-lg backdrop-blur-sm",
              },
            }}
          />
        </ThemeProvider>
      </body>
      <script defer src="https://atrio-analytics.apxcore.io/script.js" data-website-id="0d7ae725-f769-4751-95b0-7d542defbcd5"></script>
    </html>
  );
}
