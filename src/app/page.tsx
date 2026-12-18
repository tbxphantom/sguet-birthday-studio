"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  History,
  Lightbulb,
  Sparkles,
  Users,
} from "lucide-react";
import { useStudio } from "@/context/StudioContext";
import { STATUS_META } from "@/lib/mock-data";
import { getMemberMissingFields } from "@/lib/sguet-ai";

export default function DashboardPage() {
  const {
    ready,
    members,
    tasks,
    activities,
    settings,
    skipIdeaLetAICreate,
    transitionTaskStatus,
  } = useStudio();

  if (!ready) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="h-28 skeleton-box" />
          ))}
        </div>
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-96 skeleton-box" />
          <div className="lg:col-span-5 h-96 skeleton-box" />
        </div>
      </div>
    );
  }

  const upcoming3dCount = members.filter((m) => m.daysUntilBirthday <= 3).length;
  const waitingIdeaTasks = tasks.filter((t) => t.status === "CHỜ_Ý_TƯỞNG");
  const waitingApprovalTasks = tasks.filter((t) => t.status === "CHỜ_DUYỆT");
  const scheduledTasks = tasks.filter((t) => t.status === "ĐÃ_LÊN_LỊCH");

  // Sắp xếp tác vụ: Hôm nay sinh nhật ghim lên đầu, sau đó tăng dần theo số ngày còn lại
  const enrichedTasks = tasks
    .map((task) => ({
      task,
      member: members.find((m) => m.id === task.memberId)!,
    }))
    .filter((x) => Boolean(x.member))
    .sort((a, b) => a.member.daysUntilBirthday - b.member.daysUntilBirthday);

  const todayTasks = enrichedTasks.filter((x) => x.member.daysUntilBirthday === 0);

  return (
    <div className="space-y-6 pb-10">
      {/* Tiêu đề trang */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold px-2.5 py-1 rounded-full badge-primary mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Tự động hóa Truyền thông Sinh nhật CLB SGUET</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Bảng điều hành SGUET Birthday Studio
          </h1>
          <p className="text-xs sm:text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            Phát hiện sinh nhật T-3 lúc 09:00 · Tự sinh 3 phương án AI &amp; ghép Frame · Lên lịch đăng Group lúc 20:00 (GMT+7)
          </p>
        </div>

        <Link
          href="/inbox"
          className="btn-primary-grad px-4 py-2.5 text-xs sm:text-sm inline-flex items-center gap-2"
        >
          <span>Mở Hộp thư tác vụ</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* =====================================================================
          1. 5 THẺ THỐNG KÊ KPI (SỐ LỚN, TABULAR-NUMS, LỌC NHANH)
          ===================================================================== */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-3.5" aria-label="Thống kê tổng quan">
        <Link href="/inbox" className="studio-card studio-card-interactive p-4 block">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
              Tổng thành viên
            </span>
            <span
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ background: "rgba(79,124,255,0.15)", color: "#60A5FA" }}
            >
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-extrabold tabular-nums mt-2">{members.length}</div>
          <div className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>
            Đồng bộ từ Gia Phả Sheet
          </div>
        </Link>

        <Link
          href="/inbox?range=3d"
          className="studio-card studio-card-interactive p-4 block"
          style={{ borderColor: "rgba(255, 92, 147, 0.35)" }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-pink-400">Sắp sinh nhật (0–3 ngày)</span>
            <span
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ background: "rgba(255,92,147,0.15)", color: "#FF5C93" }}
            >
              <Sparkles className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-extrabold tabular-nums text-pink-400 mt-2">
            {upcoming3dCount}
          </div>
          <div className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>
            {todayTasks.length} sinh nhật ngay hôm nay
          </div>
        </Link>

        <Link
          href="/inbox?status=CHỜ_Ý_TƯỞNG"
          className="studio-card studio-card-interactive p-4 block"
          style={{ borderColor: "rgba(245, 158, 11, 0.32)" }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-400">Chờ ý tưởng</span>
            <span
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ background: "var(--warning-soft)", color: "var(--warning)" }}
            >
              <Lightbulb className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-extrabold tabular-nums text-amber-400 mt-2">
            {waitingIdeaTasks.length}
          </div>
          <div className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>
            Tự chuyển AI sau {settings.ideaWaitHours}h
          </div>
        </Link>

        <Link
          href="/inbox?status=CHỜ_DUYỆT"
          className="studio-card studio-card-interactive p-4 block"
          style={{ borderColor: "rgba(167, 139, 250, 0.34)" }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-violet-400">Chờ duyệt</span>
            <span
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ background: "rgba(167,139,250,0.16)", color: "#A78BFA" }}
            >
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-extrabold tabular-nums text-violet-400 mt-2">
            {waitingApprovalTasks.length}
          </div>
          <div className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>
            Đã có bài viết &amp; ảnh ghép
          </div>
        </Link>

        <Link
          href="/inbox?status=ĐÃ_LÊN_LỊCH"
          className="studio-card studio-card-interactive p-4 block col-span-2 lg:col-span-1"
          style={{ borderColor: "rgba(34, 197, 94, 0.32)" }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-400">Đã lên lịch</span>
            <span
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ background: "var(--success-soft)", color: "var(--success)" }}
            >
              <CalendarCheck2 className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-extrabold tabular-nums text-emerald-400 mt-2">
            {scheduledTasks.length}
          </div>
          <div className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>
            Hàng đợi đăng 20:00 GMT+7
          </div>
        </Link>
      </section>

      {/* =====================================================================
          2. BỐ CỤC CHÍNH: DANH SÁCH TÁC VỤ SẮP TỚI (TRÁI) + TIMELINE HÔM NAY (PHẢI)
          ===================================================================== */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Cột trái (7/12): Danh sách tác vụ sắp tới */}
        <section className="lg:col-span-7 space-y-3.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-base font-bold">Danh sách tác vụ sinh nhật sắp tới</h2>
            <Link
              href="/inbox"
              className="text-xs font-semibold text-indigo-400 hover:underline inline-flex items-center gap-1"
            >
              <span>Xem Kanban đầy đủ</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3.5">
            {enrichedTasks.map(({ task, member }) => {
              const isToday = member.daysUntilBirthday === 0;
              const statusMeta = STATUS_META[task.status];
              const missing = getMemberMissingFields(member, task.customUploadedAvatar);

              return (
                <article
                  key={task.id}
                  className={`studio-card p-4 sm:p-5 transition ${
                    isToday ? "studio-card-birthday-today" : "studio-card-interactive"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-2 min-w-0 flex-1">
                      {/* Dòng badge đếm ngược + trạng thái State Machine */}
                      <div className="flex flex-wrap items-center gap-2">
                        {isToday ? (
                          <span className="badge-pill badge-bday-today">
                            HÔM NAY SINH NHẬT · {member.celebrationDateDisplay}
                          </span>
                        ) : (
                          <span
                            className={`badge-pill tabular-nums ${
                              member.daysUntilBirthday <= 3 ? "badge-info" : "badge-neutral"
                            }`}
                          >
                            <Clock className="w-3 h-3" />
                            <span>
                              Còn {member.daysUntilBirthday} ngày ({member.celebrationDateDisplay})
                            </span>
                          </span>
                        )}

                        <span className={`badge-pill ${statusMeta.badgeClass}`}>
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: statusMeta.dotColor }}
                          />
                          <span>{statusMeta.label}</span>
                        </span>
                      </div>

                      {/* Họ tên + Khóa + Ban */}
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/tasks/${task.id}`}
                          className="text-base sm:text-lg font-bold hover:text-indigo-400 transition"
                        >
                          {member.fullName}
                        </Link>
                        <span className="badge-pill badge-primary">{member.generation}</span>
                        {member.department ? (
                          <span className="badge-pill badge-neutral">{member.department}</span>
                        ) : (
                          <span className="badge-pill badge-warning">Chưa có Ban</span>
                        )}
                      </div>

                      <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                        Dòng Sheet <b className="tabular-nums">#{member.sheetRow}</b> · Xưng hô:{" "}
                        <b className="capitalize">{member.pronoun}</b> · {member.classFaculty}
                      </div>

                      {/* Cảnh báo dữ liệu thiếu */}
                      {missing.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {missing.map((field) => (
                            <span key={field} className="badge-pill badge-warning">
                              <AlertTriangle className="w-3 h-3" />
                              <span>Thiếu {field}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Hành động nhanh theo từng trạng thái */}
                    <div className="flex flex-col sm:items-end gap-2 shrink-0">
                      <div className="text-[11px] tabular-nums" style={{ color: "var(--text-muted)" }}>
                        Lịch đăng: <b>{task.scheduledTimeDisplay}</b>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {task.status === "CHỜ_Ý_TƯỞNG" && (
                          <button
                            type="button"
                            onClick={() => skipIdeaLetAICreate(task.id)}
                            className="btn-surface px-3 py-1.5 text-xs font-semibold"
                          >
                            Để AI tự soạn
                          </button>
                        )}
                        {task.status === "CHỜ_DUYỆT" && (
                          <button
                            type="button"
                            onClick={() => transitionTaskStatus(task.id, "ĐÃ_LÊN_LỊCH")}
                            className="btn-surface px-3 py-1.5 text-xs font-semibold text-emerald-400"
                          >
                            Duyệt nhanh
                          </button>
                        )}
                        <Link
                          href={`/tasks/${task.id}`}
                          className="btn-primary-grad px-3.5 py-1.5 text-xs inline-flex items-center gap-1.5"
                        >
                          <span>Xử lý tác vụ</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Cột phải (5/12): Timeline "Việc cần làm hôm nay" + Nhật ký hoạt động */}
        <aside className="lg:col-span-5 space-y-5">
          {/* Timeline Việc cần làm hôm nay */}
          <div className="studio-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold">Timeline việc cần làm hôm nay</h2>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                  Tự động vận hành theo múi giờ Asia/Ho_Chi_Minh
                </p>
              </div>
              <CalendarClock className="w-5 h-5 text-indigo-400" />
            </div>

            <ol className="relative border-l ml-2.5 space-y-5 pl-5" style={{ borderColor: "var(--border-strong)" }}>
              {/* Mốc 09:00 Cron T-3 */}
              <li className="relative">
                <span className="absolute -left-[25px] top-1 w-3 h-3 rounded-full bg-amber-400 ring-4 ring-amber-400/20" />
                <div className="text-xs font-bold tabular-nums text-amber-400">09:00 · Cron T-3 Nhắc ý tưởng</div>
                <div className="text-sm font-semibold mt-0.5">
                  {waitingIdeaTasks.length} tác vụ đang chờ ban phụ trách góp ý tưởng
                </div>
                <p className="text-xs mt-0.5 leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  Đã gửi thông báo hỏi ý tưởng kèm nút &ldquo;Bỏ qua, để AI tự sáng tạo&rdquo;.
                </p>
                {waitingIdeaTasks[0] && (
                  <Link
                    href={`/tasks/${waitingIdeaTasks[0].id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:underline mt-1.5"
                  >
                    <span>Mở tác vụ chờ ý tưởng</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                )}
              </li>

              {/* Mốc Duyệt bài trước hạn */}
              <li className="relative">
                <span className="absolute -left-[25px] top-1 w-3 h-3 rounded-full bg-violet-400 ring-4 ring-violet-400/20" />
                <div className="text-xs font-bold tabular-nums text-violet-400">Trong ngày · Duyệt nội dung &amp; Frame</div>
                <div className="text-sm font-semibold mt-0.5">
                  {waitingApprovalTasks.length} bài viết đã ghép Frame sẵn sàng duyệt
                </div>
                <p className="text-xs mt-0.5 leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  Người phụ trách chỉ cần kiểm tra tên/tag và bấm Duyệt để đưa vào hàng đợi 20:00.
                </p>
                {waitingApprovalTasks[0] && (
                  <Link
                    href={`/tasks/${waitingApprovalTasks[0].id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:underline mt-1.5"
                  >
                    <span>Duyệt bài ngay</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                )}
              </li>

              {/* Mốc 19:45 Nhắc đăng Group */}
              <li className="relative">
                <span className="absolute -left-[25px] top-1 w-3 h-3 rounded-full bg-pink-400 ring-4 ring-pink-400/20" />
                <div className="text-xs font-bold tabular-nums text-pink-400">
                  19:45 → 20:00 · Đăng Facebook Private Group
                </div>
                <div className="text-sm font-semibold mt-0.5">
                  {todayTasks.length > 0
                    ? `Sinh nhật hôm nay: ${todayTasks.map((x) => x.member.fullName).join(", ")}`
                    : "Không có lịch đăng tối nay"}
                </div>
                <p className="text-xs mt-0.5 leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  Chế độ hiện tại: <b>Nhắc đăng 19:45</b> (an toàn chính sách Meta, 1-click Copy bài + Tải ảnh + Mở Group).
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  {todayTasks[0] && (
                    <Link
                      href={`/tasks/${todayTasks[0].task.id}`}
                      className="btn-surface px-2.5 py-1 text-xs font-semibold"
                    >
                      Xem bài tối nay
                    </Link>
                  )}
                  <a
                    href={settings.facebookGroupUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-surface px-2.5 py-1 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <span>Mở Group SGUET</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </li>
            </ol>
          </div>

          {/* Nhật ký hoạt động gần đây */}
          <div className="studio-card p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
                Nhật ký hoạt động gần đây
              </h2>
              <History className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
            </div>
            <div className="space-y-3">
              {activities.slice(0, 5).map((act) => (
                <Link
                  key={act.id}
                  href={`/tasks/${act.taskId}`}
                  className="block p-3 rounded-xl border transition hover:border-indigo-400/40"
                  style={{ background: "var(--surface-2)", borderColor: "var(--border)" }}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold">{act.actorName}</span>
                    <span className="tabular-nums" style={{ color: "var(--text-muted)" }}>
                      {act.timestamp}
                    </span>
                  </div>
                  <div className="text-xs font-medium mt-1" style={{ color: "var(--text-primary)" }}>
                    {act.action}
                  </div>
                  {act.detail && (
                    <div className="text-[11px] mt-0.5 truncate" style={{ color: "var(--text-muted)" }}>
                      {act.detail}
                    </div>
                  )}
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
