import type { Metadata } from "next";
import { Anton, Inter, Noto_Sans_JP, Share_Tech_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoSansJP = Noto_Sans_JP({
  subsets: ["latin"],
  variable: "--font-noto-sans-jp",
  display: "swap",
  weight: ["400", "500", "700"],
});

const anton = Anton({
  subsets: ["latin"],
  variable: "--font-anton",
  display: "swap",
  weight: "400",
});

const shareTechMono = Share_Tech_Mono({
  subsets: ["latin"],
  variable: "--font-share-tech",
  display: "swap",
  weight: "400",
});

export const metadata: Metadata = {
  title: {
    default: "game clothing ORIGINAL",
    template: "%s | game clothing ORIGINAL",
  },
  description:
    "盛岡発ストリートウェアブランド game clothing のオリジナルコレクション。GAMESON、Mr.G、TRACK CLUBなど。",
  keywords: ["game clothing", "ゲームクロージング", "盛岡", "ストリートウェア", "MORIOKA"],
  openGraph: {
    type: "website",
    locale: "ja_JP",
    siteName: "game clothing ORIGINAL",
  },
};

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "ClothingStore",
  name: "game clothing",
  legalName: "株式会社REDEMPTION",
  alternateName: "ゲームクロージング",
  url: "https://gameclothing-web.vercel.app",
  logo: "https://gameclothing-web.vercel.app/logo.png",
  image: "https://tshop.r10s.jp/gameclothing/cabinet/01311229/gameson9.jpg",
  description:
    "盛岡発ストリートウェアブランド game clothing のオリジナルコレクション。GAMESON、Mr.G、TRACK CLUBなど。",
  founder: {
    "@type": "Person",
    name: "熊谷 健吾",
  },
  foundingDate: "2003",
  address: {
    "@type": "PostalAddress",
    streetAddress: "開運橋通1-8",
    addressLocality: "盛岡市",
    addressRegion: "岩手県",
    postalCode: "020-0026",
    addressCountry: "JP",
  },
  telephone: "+81-19-656-8705",
  faxNumber: "+81-19-656-8705",
  email: "gamek5@cosmos.ocn.ne.jp",
  openingHours: ["Mo,We,Th,Fr,Sa,Su 11:00-19:00"],
  sameAs: [
    "https://www.instagram.com/gameclothing019/",
    "https://www.rakuten.co.jp/gameclothing/",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${inter.variable} ${notoSansJP.variable} ${anton.variable} ${shareTechMono.variable} h-full`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessJsonLd),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col antialiased">{children}</body>
    </html>
  );
}
