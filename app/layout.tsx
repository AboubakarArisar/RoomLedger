import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RoomShare",
  description: "Next.js 14 app with App Router, TypeScript, and Tailwind CSS"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
