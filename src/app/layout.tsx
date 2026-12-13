import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Daily's — a little more room to think",
  description: "A calm, personal home for the things you want to get done.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
