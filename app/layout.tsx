import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Клубный учет",
  description: "Учет рабочего времени, занятий и участников клубных формирований",
  metadataBase: new URL("https://klubnyi-uchet.natali08082020.chatgpt.site"),
  openGraph: {
    title: "Клубный учет",
    description: "Рабочее время, участники и отчетность",
    images: [{ url: "/og.png", width: 1792, height: 934, alt: "Клубный учет" }],
    locale: "ru_RU",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Клубный учет",
    description: "Рабочее время, участники и отчетность",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}</body></html>;
}
