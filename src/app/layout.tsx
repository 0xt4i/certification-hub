import type { Metadata } from "next";
import "./fonts/fonts.css";
import "./globals.css";
import "./lab-docs.css";

export const metadata: Metadata = {
  title: "Certification Hub",
  description: "Xây lộ trình chứng chỉ, luyện tập và theo dõi tiến độ trong một không gian học tập.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
