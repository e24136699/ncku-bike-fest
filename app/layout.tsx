import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "2027 第二十屆成大單車節｜官方網站與線上報名系統",
  description: "2027 國立成功大學第二十屆單車節官方網站，提供活動簡介、線上報名、常見問題、科系手冊、贊助廠商與籌備團隊資訊。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-TW">
      <body
        style={{
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          margin: 0,
          backgroundColor: "#1E3A5F",
        }}
      >
        <Navbar />
        <div style={{ flex: 1, backgroundColor: "#F6F4EF" }}>
          {children}
        </div>
        <Footer />
      </body>
    </html>
  );
}