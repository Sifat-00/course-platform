import type { Metadata } from "next";
import "./globals.css";
import { GeistSans } from "geist/font/sans";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Forma — Make room for what you can become",
  description: "Find your next skill, follow your own pace, and turn the things you’re excited about into things you can do.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn("h-full antialiased", "font-sans", GeistSans.variable)}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
