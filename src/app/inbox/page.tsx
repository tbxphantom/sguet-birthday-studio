"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Kanban,
  List,
  Search,
  Sparkles,
  Inbox as InboxIcon,
} from "lucide-react";
import { useStudio } from "@/context/StudioContext";
import { STATUS_META } from "@/lib/mock-data";
import { getMemberMissingFields } from "@/lib/sguet-ai";
import { TaskStatus } from "@/types/studio";

const KANBAN_COLUMNS: {
  id: string;
  title: string;
  statuses: TaskStatus[];
  accentColor: string;
}[] = [
  {
    id: "col_idea",
    title: "Chờ ý tưởng (T-3)",
    statuses: ["CHỜ_Ý_TƯỞNG"],
    accentColor: "#F59E0B",
  },
  {
    id: "col_draft",
    title: "Đang soạn AI & Ảnh",
    statuses: ["ĐANG_SOẠN"],
    accentColor: "#38BDF8",
  },
  {
    id: "col_review",
    title: "Chờ duyệt",
    statuses: ["CHỜ_DUYỆT"],
    accentColor: "#A78BFA",
  },
  {
    id: "col_scheduled",
    title: "Đã duyệt & Lên lịch 20:00",
    statuses: ["ĐÃ_DUYỆT", "ĐÃ_LÊN_LỊCH"],
    accentColor: "#4F7CFF",
  },
  {
    id: "col_other",
    title: "Đã đăng / Chưa đến hạn",
    statuses: ["ĐÃ_ĐĂNG", "CHƯA_ĐẾN_HẠN", "ĐĂNG_LỖI", "ĐÃ_HỦY"],
    accentColor: "#22C55E",
  },
];

function InboxContent() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status") || "ALL";
  const initialRange = searchParams.get("range") || "ALL";

  const {
    members,
    tasks,
    skipIdeaLetAICreate,
    transitionTaskStatus,
  } = useStudio();

  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [searchQuery, setSearchQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<string>(initialStatus);
  const [dateRangeFilter, setDateRangeFilter] = useState<string>(initialRange);

  const joined = useMemo(() => {
    return tasks
      .map((task) => ({
        task,
        member: members.find((m) => m.id === task.memberId)!,
      }))
      .filter((item) => {
        if (!item.member) return false;
        const { member, task } = item;

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const hay = `${member.fullName} ${member.generation} ${member.department} ${member.classFaculty}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }

        if (deptFilter !== "ALL") {
          if (deptFilter === "MISSING_DEPT") {
            if (member.department.trim() !== "") return false;
          } else if (member.department.toLowerCase() !== deptFilter.toLowerCase()) {
            return false;
          }
        }

        if (statusFilter !== "ALL" && task.status !== statusFilter) {
          return false;
        }

        if (dateRangeFilter === "today" && member.daysUntilBirthday !== 0) return false;
        if (dateRangeFilter === "3d" && member.daysUntilBirthday > 3) return false;
        if (dateRangeFilter === "7d" && member.daysUntilBirthday > 7) return false;

        return true;
      })
      .sort((a, b) => a.member.daysUntilBirthday - b.member.daysUntilBirthday);
  }, [tasks, members, searchQuery, deptFilter, statusFilter, dateRangeFilter]);

  const resetFilters = () => {
    setSearchQuery("");
    setDeptFilter("ALL");
    setStatusFilter("ALL");
    setDateRangeFilter("ALL");
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Header màn hình Hộp thư tác vụ */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Hộp thư tác vụ sinh nhật</h1>
          <p className="text-xs sm:text-sm mt-0.5" style={{ color: "var(--text-muted)" }}>
            Quản lý toàn bộ vòng đời bài đăng từ Chờ ý tưởng → Đang soạn → Chờ duyệt → Lên lịch 20:00
          </p>
        </div>

        {/* Chuyển đổi Dạng Kanban / Dạng Danh sách */}
        <div
          className="inline-flex p-1 rounded-xl border"
          style={{ background: "var(--surface)", borderColor: "var(--border-strong)" }}
        >
          <button
            type="button"
            onClick={() => setViewMode("kanban")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition ${
              viewMode === "kanban" ? "btn-primary-grad" : ""
            }`}
            style={viewMode !== "kanban" ? { color: "var(--text-muted)" } : undefined}
          >
            <Kanban className="w-3.5 h-3.5" />
            <span>Bảng Kanban</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition ${
              viewMode === "list" ? "btn-primary-grad" : ""
            }`}
            style={viewMode !== "list" ? { color: "var(--text-muted)" } : undefined}
          >
            <List className="w-3.5 h-3.5" />
            <span>Danh sách</span>
          </button>
        </div>
      </div>

      {/* Thanh bộ lọc đa chiều */}
      <div className="studio-card p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: "var(--text-muted)" }}
          />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm thành viên, khóa S4, S11, khoa..."
            className="studio-input w-full pl-9"
          />
        </div>

        <select
          aria-label="Lọc theo khoảng ngày"
          value={dateRangeFilter}
          onChange={(e) => setDateRangeFilter(e.target.value)}
          className="studio-input text-xs sm:text-sm font-medium"
        >
          <option value="ALL">Mọi mốc ngày</option>
          <option value="today">Hôm nay sinh nhật</option>
          <option value="3d">Trong 0–3 ngày tới</option>
          <option value="7d">Trong 7 ngày tới</option>
        </select>

        <select
          aria-label="Lọc theo Ban"
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="studio-input text-xs sm:text-sm font-medium"
        >
          <option value="ALL">Tất cả các Ban</option>
          <option value="Truyền thông">Ban Truyền thông</option>
          <option value="Sự kiện">Ban Sự kiện</option>
          <option value="Đối ngoại">Ban Đối ngoại</option>
          <option value="Nhân sự">Ban Nhân sự</option>
          <option value="Hậu cần - Kỹ thuật">Ban Hậu cần - Kỹ thuật</option>
          <option value="MISSING_DEPT">Đang thiếu cột Ban</option>
        </select>

        <select
          aria-label="Lọc theo Trạng thái"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="studio-input text-xs sm:text-sm font-medium"
        >
          <option value="ALL">Tất cả trạng thái</option>
          {Object.entries(STATUS_META).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>

        {(searchQuery || deptFilter !== "ALL" || statusFilter !== "ALL" || dateRangeFilter !== "ALL") && (
          <button
            type="button"
            onClick={resetFilters}
            className="btn-surface px-3 py-2 text-xs font-semibold"
          >
            Xóa bộ lọc
          </button>
        )}
      </div>

      {/* Empty State có minh họa SVG khi không có kết quả */}
      {joined.length === 0 ? (
        <div className="studio-card p-12 text-center space-y-3">
          <div
            className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center"
            style={{ background: "var(--surface-2)", color: "var(--text-muted)" }}
          >
            <InboxIcon className="w-7 h-7" />
          </div>
          <div className="text-base font-bold">Không tìm thấy tác vụ sinh nhật nào phù hợp</div>
          <p className="text-xs max-w-md mx-auto" style={{ color: "var(--text-muted)" }}>
            Thử mở rộng bộ lọc khoảng ngày hoặc xóa điều kiện lọc hiện tại để xem toàn bộ danh sách tác vụ trong Gia Phả SGUET.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="btn-primary-grad px-4 py-2 text-xs inline-flex items-center gap-1.5"
          >
            <span>Đặt lại bộ lọc</span>
          </button>
        </div>
      ) : viewMode === "kanban" ? (
        /* ===================================================================
           CHẾ ĐỘ 1: BẢNG KANBAN THEO STATE MACHINE
           =================================================================== */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 items-start">
          {KANBAN_COLUMNS.map((col) => {
            const colItems = joined.filter((x) => col.statuses.includes(x.task.status));
            return (
              <div
                key={col.id}
                className="rounded-2xl border p-3 space-y-3 min-h-[260px]"
                style={{ background: "var(--surface)", borderColor: "var(--border)" }}
              >
                {/* Tiêu đề cột Kanban */}
                <div className="flex items-center justify-between px-1 py-1">
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: col.accentColor }}
                    />
                    <span>{col.title}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums badge-neutral">
                    {colItems.length}
                  </span>
                </div>

                {/* Thẻ tác vụ trong cột */}
                <div className="space-y-2.5">
                  {colItems.map(({ task, member }) => {
                    const isToday = member.daysUntilBirthday === 0;
                    const missing = getMemberMissingFields(member, task.customUploadedAvatar);
                    return (
                      <div
                        key={task.id}
                        className={`rounded-xl border p-3.5 space-y-2.5 transition hover:border-indigo-400/50 ${
                          isToday ? "studio-card-birthday-today" : ""
                        }`}
                        style={
                          !isToday
                            ? { background: "var(--surface-2)", borderColor: "var(--border)" }
                            : undefined
                        }
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          {isToday ? (
                            <span className="badge-pill badge-bday-today text-[10px]">
                              <Sparkles className="w-3 h-3" />
                              <span>HÔM NAY!</span>
                            </span>
                          ) : (
                            <span className="badge-pill badge-neutral tabular-nums text-[11px]">
                              <Clock className="w-3 h-3" />
                              <span>
                                Còn {member.daysUntilBirthday} ngày ({member.celebrationDateDisplay.slice(0, 5)})
                              </span>
                            </span>
                          )}
                          <span className="badge-pill badge-primary text-[11px]">
                            {member.generation}
                          </span>
                        </div>

                        <div>
                          <Link
                            href={`/tasks/${task.id}`}
                            className="text-sm font-bold hover:text-indigo-400 transition block"
                          >
                            {member.fullName}
                          </Link>
                          <div className="text-[11px] mt-0.5" style={{ color: "var(--text-muted)" }}>
                            {member.department || "Chưa gán Ban"} · Xưng hô: {member.pronoun}
                          </div>
                        </div>

                        {missing.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {missing.map((mField) => (
                              <span key={mField} className="badge-pill badge-warning text-[10px]">
                                <AlertTriangle className="w-2.5 h-2.5" />
                                <span>Thiếu {mField}</span>
                              </span>
                            ))}
                          </div>
                        )}

                        <div
                          className="pt-2 border-t flex items-center justify-between gap-1.5"
                          style={{ borderColor: "var(--border)" }}
                        >
                          {task.status === "CHỜ_Ý_TƯỞNG" ? (
                            <button
                              type="button"
                              onClick={() => skipIdeaLetAICreate(task.id)}
                              className="text-[11px] font-semibold text-sky-400 hover:underline"
                            >
                              AI tự soạn
                            </button>
                          ) : task.status === "CHỜ_DUYỆT" ? (
                            <button
                              type="button"
                              onClick={() => transitionTaskStatus(task.id, "ĐÃ_LÊN_LỊCH")}
                              className="text-[11px] font-semibold text-emerald-400 hover:underline"
                            >
                              Duyệt 20:00
                            </button>
                          ) : (
                            <span className="text-[10px] tabular-nums" style={{ color: "var(--text-muted)" }}>
                              {task.scheduledTimeDisplay}
                            </span>
                          )}

                          <Link
                            href={`/tasks/${task.id}`}
                            className="text-xs font-bold text-indigo-400 hover:underline inline-flex items-center gap-1"
                          >
                            <span>Mở</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}

                  {colItems.length === 0 && (
                    <div
                      className="rounded-xl border border-dashed p-5 text-center text-xs"
                      style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
                    >
                      Trống
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ===================================================================
           CHẾ ĐỘ 2: DẠNG DANH SÁCH (TABLE / LIST)
           =================================================================== */
        <div className="studio-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead
                className="text-[11px] font-bold uppercase tracking-wider border-b"
                style={{
                  background: "var(--surface-2)",
                  color: "var(--text-muted)",
                  borderColor: "var(--border)",
                }}
              >
                <tr>
                  <th className="py-3.5 px-4">Thành viên</th>
                  <th className="py-3.5 px-3">Ngày sinh &amp; Đếm ngược</th>
                  <th className="py-3.5 px-3">Khóa / Ban</th>
                  <th className="py-3.5 px-3">Trạng thái</th>
                  <th className="py-3.5 px-3">Cảnh báo dữ liệu</th>
                  <th className="py-3.5 px-3">Lịch đăng Group</th>
                  <th className="py-3.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                {joined.map(({ task, member }) => {
                  const statusMeta = STATUS_META[task.status];
                  const missing = getMemberMissingFields(member, task.customUploadedAvatar);
                  const isToday = member.daysUntilBirthday === 0;
                  return (
                    <tr key={task.id} className="hover:bg-white/[0.03] transition">
                      <td className="py-3.5 px-4">
                        <Link
                          href={`/tasks/${task.id}`}
                          className="font-bold hover:text-indigo-400 transition block"
                        >
                          {member.fullName}
                        </Link>
                        <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                          Dòng #{member.sheetRow} · Xưng hô: {member.pronoun}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 tabular-nums">
                        {isToday ? (
                          <span className="badge-pill badge-bday-today">
                            HÔM NAY ({member.celebrationDateDisplay})
                          </span>
                        ) : (
                          <div>
                            <div className="font-semibold">Còn {member.daysUntilBirthday} ngày</div>
                            <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                              {member.dob}
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex flex-wrap gap-1.5">
                          <span className="badge-pill badge-primary">{member.generation}</span>
                          <span className="badge-pill badge-neutral">
                            {member.department || "Thiếu Ban"}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className={`badge-pill ${statusMeta.badgeClass}`}>
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        {missing.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {missing.map((f) => (
                              <span key={f} className="badge-pill badge-warning text-[11px]">
                                Thiếu {f}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="badge-pill badge-success text-[11px]">Đầy đủ</span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-xs tabular-nums font-medium">
                        {task.scheduledTimeDisplay}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          href={`/tasks/${task.id}`}
                          className="btn-primary-grad px-3.5 py-1.5 text-xs inline-flex items-center gap-1.5"
                        >
                          <span>Xử lý</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default function InboxPage() {
  return (
    <Suspense fallback={<div className="h-96 skeleton-box" />}>
      <InboxContent />
    </Suspense>
  );
}
