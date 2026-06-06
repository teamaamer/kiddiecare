import type { Metadata } from "next";
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackgroundMusic from "@/components/BackgroundMusic";
import Analytics from "@/components/Analytics";

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  title: "KIDDIECARE Center | Quality Childcare & Early Education",
  description: "KIDDIECARE Center provides high-quality childcare and early education for children ages 6 weeks to 5 years in a safe, nurturing, and fun environment.",
  openGraph: {
    title: "KIDDIECARE Center | Quality Childcare & Early Education",
    description: "Guiding young children through their most critical developmental years with experienced teachers and engaging activities.",
    type: "website",
  },
  other: {
    'facebook-domain-verification': 'ym0zgxd2x5vstxgzttygqu4h462gyw',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script async src="https://www.googletagmanager.com/gtag/js?id=AW-17979190143"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'AW-17979190143');
            `,
          }}
        />
      </head>
      <body
        className={`${fredoka.variable} ${nunito.variable} antialiased`}
      >
        <Analytics />
        <Navbar />
        {children}
        <Footer />
        <BackgroundMusic />
      </body>
    </html>
  );
}
