"use client";

import React, { useRef } from "react";
import { AlertTriangle, Camera, Sparkles } from "lucide-react";
import { Frame, Member } from "@/types/studio";

interface BirthdayCardPreviewProps {
  member: Member;
  frame: Frame;
  customAvatar?: string;
  onUploadPhoto?: (dataUri: string) => void;
  compact?: boolean;
}

/**
 * Bản xem trước ảnh ghép sinh nhật SGUET (tự động chèn ảnh chân dung / fallback
 * avatar chữ cái đầu + Họ tên + Ngày sinh + Thế hệ / Ban vào đúng layout Frame).
 * Sẵn sàng nâng cấp lên trình chỉnh sửa Canvas/Konva toàn màn hình ở Giai đoạn 2.
 */
export function BirthdayCardPreview({
  member,
  frame,
  customAvatar,
  onUploadPhoto,
  compact = false,
}: BirthdayCardPreviewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const photoSrc = customAvatar || member.avatarUrl;
  const hasPhoto = Boolean(photoSrc);

  const initials = member.fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .filter((_, idx, arr) => idx === 0 || idx === arr.length - 1)
    .join("")
    .toUpperCase();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUploadPhoto) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onUploadPhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const aspectClass = frame.aspectRatio === "1:1" ? "aspect-square" : "aspect-[4/5]";
  const shapeClass =
    frame.layout.avatarShape === "circle"
      ? "rounded-full"
      : frame.layout.avatarShape === "rounded"
      ? "rounded-3xl"
      : "rounded-xl";

  return (
    <div className="space-y-2.5">
      <div
        className={`relative w-full ${aspectClass} max-h-[430px] mx-auto overflow-hidden rounded-2xl border select-none flex flex-col items-center justify-between p-5 sm:p-6 text-white shadow-xl`}
        style={{
          background: `radial-gradient(circle at 18% 15%, ${frame.layout.accentFrom}44, transparent 55%), radial-gradient(circle at 84% 85%, ${frame.layout.accentTo}44, transparent 55%), ${frame.layout.bgSurface}`,
          borderColor: "rgba(255,255,255,0.14)",
        }}
      >
        {/* Viền trang trí bên trong khung Frame */}
        <div
          className="pointer-events-none absolute inset-3 rounded-xl border"
          style={{ borderColor: "rgba(255,255,255,0.12)" }}
        />

        {/* Header thương hiệu CLB trên Frame */}
        <div className="relative z-10 w-full flex items-center justify-between text-[11px] font-bold tracking-widest uppercase opacity-90">
          <span
            className="px-2.5 py-1 rounded-full text-white shadow"
            style={{
              background: `linear-gradient(135deg, ${frame.layout.accentFrom}, ${frame.layout.accentTo})`,
            }}
          >
            SGUET · HAPPY BIRTHDAY
          </span>
          <span className="tabular-nums text-white/80">{member.celebrationDateDisplay.slice(0, 5)}</span>
        </div>

        {/* Vùng chèn ảnh chân dung (Placeholder Portrait) */}
        <div className="relative z-10 my-auto flex flex-col items-center text-center">
          <div
            className={`p-1 ${shapeClass} shadow-2xl`}
            style={{
              background: `linear-gradient(135deg, ${frame.layout.accentFrom}, ${frame.layout.accentTo})`,
            }}
          >
            {hasPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoSrc}
                alt={member.fullName}
                className={`${compact ? "w-24 h-24" : "w-32 h-32 sm:w-36 sm:h-36"} object-cover ${shapeClass} bg-slate-900`}
              />
            ) : (
              <div
                className={`${compact ? "w-24 h-24 text-2xl" : "w-32 h-32 sm:w-36 sm:h-36 text-3xl"} ${shapeClass} flex flex-col items-center justify-center font-extrabold tracking-wide`}
                style={{
                  background: `linear-gradient(145deg, ${frame.layout.accentFrom}cc, ${frame.layout.accentTo}cc)`,
                }}
              >
                <span>{initials}</span>
              </div>
            )}
          </div>

          {/* Cảnh báo thiếu ảnh + nút tải ảnh ngay tại chỗ */}
          {!hasPhoto && (
            <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/25 text-amber-200 border border-amber-400/40 backdrop-blur-sm">
              <AlertTriangle className="w-3 h-3 shrink-0" />
              <span>Thiếu ảnh · Đang dùng Avatar chữ cái đầu</span>
            </div>
          )}

          {/* Ô Tên + Thế hệ / Ban trên Frame */}
          <div className="mt-3.5 space-y-1">
            <div className="text-[11px] uppercase tracking-[0.2em] text-white/70 font-semibold">
              Chúc mừng sinh nhật {member.pronoun}
            </div>
            <div className={`${compact ? "text-lg" : "text-xl sm:text-2xl"} font-extrabold tracking-tight text-white drop-shadow`}>
              {member.fullName}
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-white/10 border border-white/15 text-white/95">
              <Sparkles className="w-3 h-3" />
              <span>
                {member.generation} · {member.department || "Đại gia đình SGUET"}
              </span>
            </div>
          </div>
        </div>

        {/* Chân Frame */}
        <div className="relative z-10 w-full flex items-center justify-between text-[10px] text-white/65 font-medium">
          <span>Support Group UET</span>
          <span className="tabular-nums">Frame: {frame.name}</span>
        </div>
      </div>

      {/* Nút tải ảnh thành viên tại chỗ */}
      {onUploadPhoto && (
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            Tỉ lệ xuất Facebook: <b className="tabular-nums">{frame.aspectRatio}</b> (PNG ≥ 1080px ở Giai đoạn 2)
          </span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-surface px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
          >
            <Camera className="w-3.5 h-3.5 text-sky-400" />
            <span>{hasPhoto ? "Đổi ảnh chân dung" : "Tải ảnh thành viên lên"}</span>
          </button>
        </div>
      )}
    </div>
  );
}
