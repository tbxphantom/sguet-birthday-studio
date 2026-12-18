import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import { StudioProvider } from "@/context/StudioContext";
import { AppShell } from "@/components/AppShell";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-be-vietnam",
});

export const metadata: Metadata = {
  title: "SGUET Birthday Studio — Tự động hóa truyền thông sinh nhật CLB",
  description:
    "Hệ thống quản lý, nhắc việc T-3, sáng tạo lời chúc AI, ghép frame ảnh và lên lịch đăng sinh nhật thành viên SGUET lúc 20:00 GMT+7.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" data-theme="dark" suppressHydrationWarning>
      <body className={`${beVietnamPro.variable} font-sans`}>
        <StudioProvider>
          <AppShell>{children}</AppShell>
        </StudioProvider>
      </body>
    </html>
  );
}
