import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import AppProviders from "@/providers/app-providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "WorkSphere",
    template: "%s | WorkSphere",
  },
  description:
    "WorkSphere is a project management and workflow platform for teams and organizations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
     <body>
       <AppProviders>
        {children}
      </AppProviders>
     </body>
    </html>
  );
}
