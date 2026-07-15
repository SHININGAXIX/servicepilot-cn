import type { Metadata } from "next";
import "./globals.css";

const title = "ServicePilot | AI 客服工单运营台";
const description = "面向中国电商客服场景的 AI 工单分流、知识检索、工具调用、人工审批与效果评测工作台。";
const siteUrl = "https://servicepilot-cn-mxy.shiningaxis.chatgpt.site";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  openGraph: {
    title,
    description,
    type: "website",
    locale: "zh_CN",
    url: siteUrl,
    images: [{ url: "/og.png", width: 1536, height: 1024, alt: "ServicePilot AI 客服工单运营台" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
