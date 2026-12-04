import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Prakhar Piyush | CS Undergrad & Software Developer",
  description:
    "Portfolio of Prakhar Piyush, a Computer Science & Engineering student at Adamas University building web apps, REST APIs, database systems, and IoT solutions.",
  keywords: [
    "Prakhar Piyush",
    "Computer Science Student",
    "Software Developer Kolkata",
    "Adamas University",
    "Python Developer",
    "Flask REST API",
    "Full Stack Web Developer",
    "IoT Developer",
  ],
  authors: [{ name: "Prakhar Piyush" }],
  openGraph: {
    type: "website",
    title: "Prakhar Piyush | CS Undergrad & Software Developer",
    description:
      "Portfolio of Prakhar Piyush, a Computer Science & Engineering student at Adamas University building web apps, REST APIs, database systems, and IoT solutions.",
    siteName: "Prakhar Piyush Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Prakhar Piyush | CS Undergrad & Software Developer",
    description:
      "Portfolio of Prakhar Piyush, a Computer Science & Engineering student at Adamas University building web apps, REST APIs, database systems, and IoT solutions.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <meta name="theme-color" content="#0c0d0e" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* Google Fonts: Syne, Space Grotesk, JetBrains Mono, Inter */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:ital,wght@0,300;0,400;0,500;0,600;1,400&family=Space+Grotesk:wght@300;400;500;600;700&family=Syne:wght@400;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#0c0d0e] text-[#f4f3ef] antialiased selection:bg-[#e65c24] selection:text-white overflow-x-hidden font-space">
        {children}
      </body>
    </html>
  );
}
