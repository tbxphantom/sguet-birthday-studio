"use client";

import React, { useState } from "react";
import { Check, CheckCircle2, Copy, Lock } from "lucide-react";
import { Frame, Member } from "@/types/studio";
import { BirthdayCardPreview } from "@/components/BirthdayCardPreview";

interface FacebookPostPreviewProps {
  content: string;
  member: Member;
  frame: Frame;
  customAvatar?: string;
  onUploadPhoto?: (dataUri: string) => void;
  onCopySuccess?: () => void;
  showImage?: boolean;
}

/**
 * Tách các tag dạng [Tên](https://facebook.com/...) để tô xanh đúng chuẩn bài đăng Facebook,
 * sử dụng font sans-serif tự nhiên (tuyệt đối không dùng font monospace).
 */
function renderContentWithFacebookMentions(raw: string): React.ReactNode[] {
  const regex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
  const nodes: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(raw)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(raw.slice(lastIdx, match.index));
    }
    const label = match[1];
    const url = match[2];
    nodes.push(
      <a
        key={`${match.index}-${url}`}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="fb-tag-pill"
        title={`Mở trang Facebook: ${url}`}
      >
        {label}
      </a>
    );
    lastIdx = regex.lastIndex;
  }

  if (lastIdx < raw.length) {
    nodes.push(raw.slice(lastIdx));
  }

  return nodes;
}

export function FacebookPostPreview({
  content,
  member,
  frame,
  customAvatar,
  onUploadPhoto,
  onCopySuccess,
  showImage = true,
}: FacebookPostPreviewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    onCopySuccess?.();
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="rounded-2xl border p-4 sm:p-5 space-y-4"
      style={{
        background: "var(--surface-2)",
        borderColor: "var(--border)",
      }}
    >
      {/* Header Fanpage / Facebook Private Group */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center font-extrabold text-xs text-white shrink-0 shadow"
            style={{ background: "var(--primary-grad)" }}
          >
            SG
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-sm font-bold truncate">
              <span className="truncate">SGUET - Gia Phả &amp; Truyền Thông Nội Bộ</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            </div>
            <div
              className="flex items-center gap-1.5 text-[11px]"
              style={{ color: "var(--text-muted)" }}
            >
              <span>Vừa xong</span>
              <span>·</span>
              <Lock className="w-3 h-3" />
              <span>Facebook Private Group · 20:00 GMT+7</span>
            </div>
          </div>
        </div>

        {/* Nút Copy phản hồi "Đã copy ✓" màu xanh lục trong 2 giây */}
        <button
          type="button"
          onClick={handleCopy}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition ${
            copied ? "bg-emerald-500 text-white shadow-lg" : "btn-primary-grad"
          }`}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Đã copy ✓</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy nội dung</span>
            </>
          )}
        </button>
      </div>

      {/* Nội dung chữ bài đăng (Font sans thường, khoảng thở tự nhiên như Facebook) */}
      <div
        className="rounded-xl border p-4 text-[14.5px] leading-[1.68] whitespace-pre-wrap break-words font-sans"
        style={{
          background: "var(--surface)",
          borderColor: "var(--border)",
          color: "var(--text-primary)",
        }}
      >
        {renderContentWithFacebookMentions(content)}
      </div>

      {/* Ảnh ghép sinh nhật đính kèm dưới bài đăng */}
      {showImage && (
        <BirthdayCardPreview
          member={member}
          frame={frame}
          customAvatar={customAvatar}
          onUploadPhoto={onUploadPhoto}
        />
      )}
    </div>
  );
}
