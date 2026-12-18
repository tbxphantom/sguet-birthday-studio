"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Layers } from "lucide-react";

const ROADMAP_INFO: Record<
  string,
  { phase: string; title: string; items: string[] }
> = {
  frames: {
    phase: "Giai đoạn 2",
    title: "Kho Frame Sinh Nhật & Trình Chỉnh Ảnh Trực Tuyến",
    items: [
      "Upload PNG/JPG/WebP (≤ 10MB), gắn thẻ theo Ban, phong cách, tỉ lệ 1:1 & 4:5",
      "Sinh 4 phương án Frame bằng AI theo prompt (chừa sẵn vùng trống cho ảnh & tên)",
      "Công cụ kéo-thả đánh dấu JSON Layout cho khung chân dung, ô tên, ngày sinh, khóa/ban",
      "Trình chỉnh ảnh Canvas/Konva toàn màn hình: kéo/zoom/xoay, độ sáng, tương phản, chỉnh font tiếng Việt, Undo/Redo, xuất PNG ≥ 1080px",
    ],
  },
  members: {
    phase: "Giai đoạn 3",
    title: "Đồng Bộ Gia Phả Google Sheet & Cron T-3",
    items: [
      "Đồng bộ định kỳ từ Google Sheets API (Service Account) hoặc CSV link",
      "Bảng rà soát thiếu thông tin (Ngày sinh, Ban, Link FB, Ảnh) với thanh tiến độ & sửa inline",
      "Cron job chạy 09:00 Asia/Ho_Chi_Minh khởi tạo tác vụ T-3 & gửi thông báo đa kênh",
    ],
  },
  schedule: {
    phase: "Giai đoạn 4",
    title: "Lịch Đăng Bài & Publisher 2 Chế Độ (20:00 GMT+7)",
    items: [
      "Lịch tháng & danh sách hàng đợi đăng Facebook Private Group lúc 20:00 đúng ngày sinh nhật",
      "Adapter Chế độ Nhắc đăng 19:45 (Copy bài + Tải ảnh + Mở Group + Đánh dấu đã đăng)",
      "Adapter Chế độ Tự động qua Webhook ngoài (retry tối đa 3 lần, ghi log chi tiết)",
    ],
  },
  settings: {
    phase: "Giai đoạn 3–4",
    title: "Cấu Hình Hệ Thống, AI Provider & Phân Quyền",
    items: [
      "Cấu hình Google Sheet, AIProvider (Gemini / Claude / OpenAI) & System Prompt tùy chỉnh",
      "Kênh thông báo Email (SMTP/Resend), Telegram Bot, Webhook kèm nút Kiểm tra kết nối",
      "Quản lý phân quyền Admin / Editor theo Ban / Viewer & lưu khóa API an toàn",
    ],
  },
};

export default function RoadmapPreviewPage() {
  const params = useParams<{ slug: string }>();
  const info = ROADMAP_INFO[params.slug] || ROADMAP_INFO.frames;

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-5">
      <Link
        href="/"
        className="btn-surface px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Quay lại Giai đoạn 1 (Dashboard)</span>
      </Link>

      <div className="studio-card p-6 sm:p-8 space-y-4">
        <div className="inline-flex items-center gap-2 badge-pill badge-primary">
          <Layers className="w-3.5 h-3.5" />
          <span>{info.phase} · Đang chờ duyệt Giai đoạn 1</span>
        </div>

        <h1 className="text-xl sm:text-2xl font-extrabold">{info.title}</h1>
        <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
          Phân hệ này đã được định nghĩa sẵn mô hình dữ liệu trong <code>src/types/studio.ts</code> và sẽ được triển khai ngay khi bạn xác nhận hoàn tất Giai đoạn 1.
        </p>

        <ul className="space-y-2.5 pt-2">
          {info.items.map((item) => (
            <li
              key={item}
              className="p-3 rounded-xl border text-xs sm:text-sm"
              style={{ background: "var(--surface-2)", borderColor: "var(--border)" }}
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
