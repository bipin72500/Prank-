import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BONI vs BHAI — THE ROAST BATTLE 💀",
  description:
    "Aaj teri aur meri baat hogi... lekin iss baar jawab dena padega! Interactive Hinglish sibling roast battle.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#090412",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-dvh bg-[#07040d] text-slate-100 antialiased selection:bg-purple-600/40 selection:text-white">
        {children}
      </body>
    </html>
  );
}
