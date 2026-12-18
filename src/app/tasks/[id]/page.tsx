"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  FileText,
  History,
  Image as ImageIcon,
  Lightbulb,
  Lock,
  RefreshCw,
  Save,
  Send,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { useStudio } from "@/context/StudioContext";
import { STATUS_META } from "@/lib/mock-data";
import { getMemberMissingFields } from "@/lib/sguet-ai";
import { FacebookPostPreview } from "@/components/FacebookPostPreview";
import { BirthdayCardPreview } from "@/components/BirthdayCardPreview";
import { PronounType, ToneStyle } from "@/types/studio";

const WORKFLOW_STEPS = [
  { step: 1, label: "Ý tưởng" },
  { step: 2, label: "Nội dung AI" },
  { step: 3, label: "Ảnh & Frame" },
  { step: 4, label: "Duyệt bài" },
  { step: 5, label: "Lịch 20:00" },
  { step: 6, label: "Đã đăng" },
];

const TONE_OPTIONS: { value: ToneStyle; label: string; desc: string }[] = [
  { value: "am_ap", label: "Ấm áp", desc: "Tình cảm, gắn kết kỷ niệm CLB" },
  { value: "vui_ve", label: "Vui vẻ", desc: "Trẻ trung, giàu năng lượng" },
  { value: "trang_trong", label: "Trang trọng", desc: "Lịch sự, tri ân cựu thành viên" },
];

export default function TaskWorkspacePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    ready,
    members,
    tasks,
    frames,
    activities,
    settings,
    currentUser,
    canEditTask,
    pushToast,
    patchMemberInfo,
    submitIdeaForTask,
    skipIdeaLetAICreate,
    regenerateTaskDrafts,
    selectTaskDraft,
    updateTaskFinalContent,
    selectTaskFrame,
    uploadTaskMemberPhoto,
    transitionTaskStatus,
    saveTaskDraftProgress,
  } = useStudio();

  const task = tasks.find((t) => t.id === params.id) || tasks[0];
  const member = members.find((m) => m.id === task?.memberId) || members[0];
  const activeFrame = frames.find((f) => f.id === task?.selectedFrameId) || frames[0];

  const [ideaInput, setIdeaInput] = useState(task?.ideaNote || "");
  const [rightTab, setRightTab] = useState<"post" | "image">("post");
  const [editProfileOpen, setEditProfileOpen] = useState(false);

  // State cho form bổ sung nhanh thông tin thiếu của thành viên
  const [patchDept, setPatchDept] = useState(member?.department || "");
  const [patchPronoun, setPatchPronoun] = useState<PronounType>(member?.pronoun || "anh");
  const [patchFb, setPatchFb] = useState(member?.facebookUrl || "");

  useEffect(() => {
    if (task && member) {
      setIdeaInput(task.ideaNote);
      setPatchDept(member.department);
      setPatchPronoun(member.pronoun);
      setPatchFb(member.facebookUrl);
    }
  }, [task?.id, member?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const missingFields = useMemo(
    () => (member ? getMemberMissingFields(member, task?.customUploadedAvatar) : []),
    [member, task?.customUploadedAvatar]
  );

  // Kiểm tra tự động các quy tắc bắt buộc của bài chúc SGUET (Mục 3)
  const ruleChecks = useMemo(() => {
    if (!task || !member) return [];
    const text = task.finalContent.trim();
    const lines = text.split("\n").filter((l) => l.trim().length > 0);
    const firstLine = lines[0] || "";
    const lastLine = lines[lines.length - 1] || "";
    const expectedClosing = `HAPPY BIRTHDAY ${member.pronoun.toUpperCase()} ${member.fullName.trim().toUpperCase()}!`;

    return [
      {
        label: 'Tiêu đề IN HOA có dấu "!!!"',
        ok: firstLine === firstLine.toUpperCase() && firstLine.includes("!!!"),
      },
      {
        label: `Xưng hô đúng "${member.pronoun}" & nhắc khóa ${member.generation}`,
        ok:
          text.toLowerCase().includes(member.pronoun) &&
          text.toUpperCase().includes(member.generation.toUpperCase()),
      },
      {
        label: member.facebookUrl
          ? "Đã gắn tag [Tên](link_facebook)"
          : "Chưa có Link FB (đang hiển thị tên thường)",
        ok: member.facebookUrl ? /\[[^\]]+\]\(https?:\/\/[^\s)]+\)/.test(text) : true,
      },
      {
        label: `Câu kết "${expectedClosing}"`,
        ok: lastLine.trim() === expectedClosing,
      },
    ];
  }, [task, member]);

  if (!ready || !task || !member) {
    return (
      <div className="space-y-5">
        <div className="h-20 skeleton-box" />
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 h-[560px] skeleton-box" />
          <div className="lg:col-span-6 h-[560px] skeleton-box" />
        </div>
      </div>
    );
  }

  const statusMeta = STATUS_META[task.status];
  const currentStep = statusMeta.stepIndex;
  const editable = canEditTask(member.department);
  const isToday = member.daysUntilBirthday === 0;
  const taskActivities = activities.filter((a) => a.taskId === task.id);

  const handleSaveMemberPatch = () => {
    patchMemberInfo(member.id, {
      department: patchDept.trim(),
      pronoun: patchPronoun,
      facebookUrl: patchFb.trim(),
    });
    setEditProfileOpen(false);
  };

  return (
    <div className="space-y-5 pb-28">
      {/* =====================================================================
          THANH ĐIỀU HƯỚNG TRÊN CÙNG + CHUYỂN NHANH GIỮA 6 TÁC VỤ MẪU
          ===================================================================== */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Link
            href="/inbox"
            className="btn-surface px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Hộp thư</span>
          </Link>
          <span className={`badge-pill ${statusMeta.badgeClass}`}>
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: statusMeta.dotColor }}
            />
            <span>{statusMeta.label}</span>
          </span>
          {!editable && (
            <span className="badge-pill badge-warning">
              <Lock className="w-3 h-3" />
              <span>Chế độ Chỉ xem ({currentUser.role})</span>
            </span>
          )}
        </div>

        {/* Bộ chuyển nhanh tác vụ để duyệt liên hoàn */}
        <div className="flex items-center gap-2">
          <span className="text-xs hidden sm:inline" style={{ color: "var(--text-muted)" }}>
            Chuyển nhanh tác vụ:
          </span>
          <select
            aria-label="Chọn tác vụ thành viên khác"
            value={task.id}
            onChange={(e) => router.push(`/tasks/${e.target.value}`)}
            className="studio-input text-xs font-semibold py-1.5"
          >
            {tasks.map((t) => {
              const m = members.find((x) => x.id === t.memberId);
              if (!m) return null;
              return (
                <option key={t.id} value={t.id}>
                  {m.daysUntilBirthday === 0
                    ? `[HÔM NAY] ${m.fullName} (${m.generation})`
                    : `[Còn ${m.daysUntilBirthday} ngày] ${m.fullName} (${m.generation})`}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* =====================================================================
          STEPPER TRỰC QUAN 6 BƯỚC (Ý TƯỞNG -> NỘI DUNG -> ẢNH -> DUYỆT -> LỊCH -> ĐÃ ĐĂNG)
          ===================================================================== */}
      <section className="studio-card p-4 sm:p-5" aria-label="Tiến độ xử lý bài sinh nhật">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {WORKFLOW_STEPS.map((s) => {
            const done = currentStep > s.step || task.status === "ĐÃ_ĐĂNG";
            const active = currentStep === s.step && task.status !== "ĐÃ_ĐĂNG";
            return (
              <div
                key={s.step}
                className="flex items-center gap-2.5 p-2 rounded-xl border transition"
                style={{
                  background: active
                    ? "rgba(79, 124, 255, 0.14)"
                    : done
                    ? "var(--success-soft)"
                    : "var(--surface-2)",
                  borderColor: active
                    ? "rgba(79, 124, 255, 0.45)"
                    : done
                    ? "rgba(34, 197, 94, 0.35)"
                    : "var(--border)",
                }}
              >
                <span
                  className={`w-6 h-6 rounded-full text-[11px] font-extrabold flex items-center justify-center shrink-0 tabular-nums ${
                    done
                      ? "bg-emerald-500 text-white"
                      : active
                      ? "text-white"
                      : "text-slate-400 bg-black/20"
                  }`}
                  style={active ? { background: "var(--primary-grad)" } : undefined}
                >
                  {done ? <Check className="w-3.5 h-3.5" /> : s.step}
                </span>
                <span
                  className="text-xs font-bold truncate"
                  style={{
                    color: active || done ? "var(--text-primary)" : "var(--text-muted)",
                  }}
                >
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          BỐ CỤC 2 CỘT CHÍNH: TRÁI (SOẠN THẢO & AI) · PHẢI (LIVE PREVIEW FACEBOOK & FRAME)
          ===================================================================== */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* CỘT TRÁI (6/12): Thông tin thành viên + Ý tưởng + Giọng văn + 3 phương án AI */}
        <div className="lg:col-span-6 space-y-5">
          {/* 1. Hồ sơ thành viên & Cảnh báo thiếu dữ liệu */}
          <section
            className={`studio-card p-5 space-y-4 ${
              isToday ? "studio-card-birthday-today" : ""
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  {isToday ? (
                    <span className="badge-pill badge-bday-today">
                      <Sparkles className="w-3 h-3" />
                      <span>HÔM NAY SINH NHẬT · {member.celebrationDateDisplay}</span>
                    </span>
                  ) : (
                    <span className="badge-pill badge-info tabular-nums">
                      <Clock className="w-3 h-3" />
                      <span>
                        Còn {member.daysUntilBirthday} ngày ({member.celebrationDateDisplay})
                      </span>
                    </span>
                  )}
                  <span className="badge-pill badge-primary">{member.generation}</span>
                  <span className="badge-pill badge-neutral">
                    {member.department || "Chưa gán Ban"}
                  </span>
                </div>

                <h1 className="text-xl sm:text-2xl font-extrabold">{member.fullName}</h1>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  Ngày sinh gốc: <b className="tabular-nums">{member.dob}</b> · Xưng hô:{" "}
                  <b className="capitalize">{member.pronoun}</b> · {member.classFaculty}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditProfileOpen((v) => !v)}
                className="btn-surface px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <UserCheck className="w-3.5 h-3.5 text-sky-400" />
                <span>Sửa nhanh hồ sơ</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${editProfileOpen ? "rotate-180" : ""}`}
                />
              </button>
            </div>

            {missingFields.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {missingFields.map((f) => (
                  <span key={f} className="badge-pill badge-warning">
                    <AlertTriangle className="w-3 h-3" />
                    <span>Thiếu {f}</span>
                  </span>
                ))}
              </div>
            )}

            {/* Ngăn sửa nhanh Ban / Xưng hô / Link FB */}
            {(editProfileOpen || missingFields.includes("Ban")) && (
              <div
                className="p-3.5 rounded-xl border space-y-3"
                style={{ background: "var(--surface-2)", borderColor: "var(--border-strong)" }}
              >
                <div className="text-xs font-bold">
                  Bổ sung nhanh thông tin (tự động cập nhật lời chúc AI)
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] block mb-1" style={{ color: "var(--text-muted)" }}>
                      Ban chuyên môn
                    </label>
                    <input
                      value={patchDept}
                      onChange={(e) => setPatchDept(e.target.value)}
                      placeholder="VD: Truyền thông / Sự kiện..."
                      className="studio-input w-full text-xs"
                      disabled={!editable}
                    />
                  </div>
                  <div>
                    <label className="text-[11px] block mb-1" style={{ color: "var(--text-muted)" }}>
                      Xưng hô
                    </label>
                    <select
                      value={patchPronoun}
                      onChange={(e) => setPatchPronoun(e.target.value as PronounType)}
                      className="studio-input w-full text-xs"
                      disabled={!editable}
                    >
                      <option value="anh">Anh (Chàng trai)</option>
                      <option value="chị">Chị (Cô gái)</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[11px] block mb-1" style={{ color: "var(--text-muted)" }}>
                    Link Facebook thành viên (để gắn tag [Tên](link))
                  </label>
                  <input
                    value={patchFb}
                    onChange={(e) => setPatchFb(e.target.value)}
                    placeholder="https://www.facebook.com/groups/3811021055857781/user/..."
                    className="studio-input w-full text-xs"
                    disabled={!editable}
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={!editable}
                    onClick={handleSaveMemberPatch}
                    className="btn-primary-grad px-3.5 py-1.5 text-xs inline-flex items-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Lưu &amp; Cập nhật lời chúc</span>
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* 2. Ô nhập Ý tưởng lời chúc từ Ban phụ trách (T-3) */}
          <section className="studio-card p-5 space-y-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: "var(--warning-soft)", color: "var(--warning)" }}
                >
                  <Lightbulb className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-sm font-bold">
                    Bạn có ý tưởng gì cho lời chúc của {member.firstName} không?
                  </h2>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    Hạn chờ ý tưởng: {task.ideaDeadlineDisplay} (quá hạn AI tự sáng tạo theo mẫu SGUET)
                  </p>
                </div>
              </div>
            </div>

            <textarea
              rows={2}
              value={ideaInput}
              onChange={(e) => setIdeaInput(e.target.value)}
              disabled={!editable}
              placeholder={`VD: Kỷ niệm đáng nhớ cùng ${member.pronoun} ${member.firstName} ở ${
                member.department ? `nhà ${member.department}` : "CLB SGUET"
              }... (AI chỉ dựa trên dữ liệu thật bạn nhập, không tự bịa)`}
              className="studio-input w-full text-sm leading-relaxed"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={!editable}
                onClick={() => {
                  setIdeaInput("");
                  skipIdeaLetAICreate(task.id);
                }}
                className="btn-surface px-3.5 py-2 text-xs font-semibold"
              >
                Bỏ qua, để AI tự sáng tạo
              </button>

              <button
                type="button"
                disabled={!editable}
                onClick={() => submitIdeaForTask(task.id, ideaInput)}
                className="btn-primary-grad px-4 py-2 text-xs inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Viết lời chúc từ ý tưởng này</span>
              </button>
            </div>
          </section>

          {/* 3. Chọn giọng văn + 3 Phương án AI + Chỉnh sửa tay */}
          <section className="studio-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div>
                <h2 className="text-sm font-bold">3 Phương án lời chúc AI</h2>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  Chọn giọng văn, bấm 1 phương án để áp dụng rồi chỉnh nhẹ nếu cần
                </p>
              </div>

              <button
                type="button"
                disabled={!editable}
                onClick={() => regenerateTaskDrafts(task.id, task.tone, ideaInput)}
                className="btn-surface px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5 text-sky-400" />
                <span>Sinh lại 3 phương án</span>
              </button>
            </div>

            {/* Lựa chọn giọng văn */}
            <div className="grid grid-cols-3 gap-2">
              {TONE_OPTIONS.map((opt) => {
                const active = task.tone === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={!editable}
                    onClick={() => regenerateTaskDrafts(task.id, opt.value, ideaInput)}
                    className="p-2.5 rounded-xl border text-left transition"
                    style={{
                      background: active ? "rgba(79, 124, 255, 0.16)" : "var(--surface-2)",
                      borderColor: active ? "rgba(79, 124, 255, 0.5)" : "var(--border)",
                    }}
                  >
                    <div className="text-xs font-bold">{opt.label}</div>
                    <div className="text-[11px] truncate mt-0.5" style={{ color: "var(--text-muted)" }}>
                      {opt.desc}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 3 thẻ Phương án AI */}
            <div className="space-y-2.5">
              {task.drafts.map((draft) => {
                const selected = draft.id === task.selectedDraftId;
                return (
                  <button
                    key={draft.id}
                    type="button"
                    onClick={() => selectTaskDraft(task.id, draft.id)}
                    className="w-full text-left p-3.5 rounded-xl border transition space-y-1.5"
                    style={{
                      background: selected ? "rgba(79, 124, 255, 0.12)" : "var(--surface-2)",
                      borderColor: selected ? "var(--primary)" : "var(--border)",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold flex items-center gap-1.5">
                        {selected && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />}
                        <span>{draft.label}</span>
                      </span>
                      <span className="text-[11px] tabular-nums" style={{ color: "var(--text-muted)" }}>
                        {selected ? "Đang chọn" : "Bấm để dùng"}
                      </span>
                    </div>
                    <p
                      className="text-xs line-clamp-2 leading-relaxed font-sans"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {draft.content}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Ô chỉnh sửa trực tiếp nội dung bài chúc (Font sans thường) */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold">Chỉnh sửa trực tiếp nội dung đăng bài</label>
                <span className="text-[11px] tabular-nums" style={{ color: "var(--text-muted)" }}>
                  {task.finalContent.length} ký tự
                </span>
              </div>
              <textarea
                rows={9}
                value={task.finalContent}
                disabled={!editable}
                onChange={(e) => updateTaskFinalContent(task.id, e.target.value)}
                className="studio-input w-full text-sm leading-relaxed font-sans"
              />
            </div>

            {/* Bộ kiểm tra tuân thủ quy tắc bài chúc SGUET */}
            <div
              className="p-3.5 rounded-xl border grid sm:grid-cols-2 gap-2"
              style={{ background: "var(--surface-2)", borderColor: "var(--border)" }}
            >
              {ruleChecks.map((rc) => (
                <div key={rc.label} className="flex items-center gap-2 text-xs">
                  {rc.ok ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  )}
                  <span
                    className="truncate"
                    style={{ color: rc.ok ? "var(--text-secondary)" : "#FBBF24" }}
                    title={rc.label}
                  >
                    {rc.label}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Lịch sử hoạt động của tác vụ */}
          <section className="studio-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
                Lịch sử hoạt động tác vụ ({taskActivities.length})
              </h2>
              <History className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
            </div>
            <div className="space-y-2 max-h-52 overflow-y-auto">
              {taskActivities.map((act) => (
                <div
                  key={act.id}
                  className="p-2.5 rounded-xl border text-xs"
                  style={{ background: "var(--surface-2)", borderColor: "var(--border)" }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{act.actorName}</span>
                    <span className="tabular-nums text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {act.timestamp}
                    </span>
                  </div>
                  <div className="mt-0.5">{act.action}</div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* CỘT PHẢI (6/12): XEM TRƯỚC BÀI ĐĂNG FACEBOOK & THƯ VIỆN FRAME */}
        <div className="lg:col-span-6 lg:sticky lg:top-20 space-y-4">
          <div className="studio-card p-5 space-y-4">
            {/* Chuyển tab Nội dung Facebook / Ảnh & Kho Frame */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold">Xem trước xuất bản</h2>
              <div
                className="inline-flex p-1 rounded-xl border"
                style={{ background: "var(--surface-2)", borderColor: "var(--border-strong)" }}
              >
                <button
                  type="button"
                  onClick={() => setRightTab("post")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                    rightTab === "post" ? "btn-primary-grad" : ""
                  }`}
                  style={rightTab !== "post" ? { color: "var(--text-muted)" } : undefined}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Bài đăng Facebook</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab("image")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                    rightTab === "image" ? "btn-primary-grad" : ""
                  }`}
                  style={rightTab !== "image" ? { color: "var(--text-muted)" } : undefined}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Ảnh &amp; Đổi Frame ({frames.length})</span>
                </button>
              </div>
            </div>

            {rightTab === "post" ? (
              <FacebookPostPreview
                content={task.finalContent}
                member={member}
                frame={activeFrame}
                customAvatar={task.customUploadedAvatar}
                onUploadPhoto={editable ? (uri) => uploadTaskMemberPhoto(task.id, uri) : undefined}
                onCopySuccess={() => pushToast("Đã copy nội dung bài chúc vào clipboard")}
              />
            ) : (
              <div className="space-y-4">
                <BirthdayCardPreview
                  member={member}
                  frame={activeFrame}
                  customAvatar={task.customUploadedAvatar}
                  onUploadPhoto={editable ? (uri) => uploadTaskMemberPhoto(task.id, uri) : undefined}
                />

                {/* Thư viện Frame thu nhỏ đổi 1-click (ưu tiên theo Ban, tránh lặp 7 ngày) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold">Đổi nhanh Frame sinh nhật (1-click)</span>
                    <Link
                      href="/roadmap/frames"
                      className="text-indigo-400 font-semibold hover:underline"
                    >
                      Trình chỉnh ảnh Canvas (GĐ 2) →
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {frames.map((fr) => {
                      const selected = fr.id === activeFrame.id;
                      const matchedDept =
                        member.department &&
                        fr.departmentTag.toLowerCase() === member.department.toLowerCase();
                      const usedRecently =
                        fr.lastUsedDaysAgo !== undefined && fr.lastUsedDaysAgo < 7;

                      return (
                        <button
                          key={fr.id}
                          type="button"
                          disabled={!editable}
                          onClick={() => selectTaskFrame(task.id, fr.id)}
                          className="p-3 rounded-xl border text-left transition space-y-1.5"
                          style={{
                            background: selected ? "rgba(79,124,255,0.15)" : "var(--surface-2)",
                            borderColor: selected ? "var(--primary)" : "var(--border)",
                          }}
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <span
                              className="w-5 h-5 rounded-md shrink-0"
                              style={{
                                background: `linear-gradient(135deg, ${fr.layout.accentFrom}, ${fr.layout.accentTo})`,
                              }}
                            />
                            <span className="text-[10px] font-bold badge-pill badge-neutral tabular-nums">
                              {fr.aspectRatio}
                            </span>
                          </div>
                          <div className="text-xs font-bold truncate">{fr.name}</div>
                          <div className="flex flex-wrap gap-1">
                            {matchedDept && (
                              <span className="badge-pill badge-success text-[10px]">
                                Khớp Ban
                              </span>
                            )}
                            {usedRecently && (
                              <span className="badge-pill badge-warning text-[10px]">
                                Đã dùng {fr.lastUsedDaysAgo} ngày trước
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =====================================================================
          THANH HÀNH ĐỘNG CỐ ĐỊNH PHÍA DƯỚI (STICKY BOTTOM ACTION BAR)
          Cho phép Lưu nháp · Gửi duyệt · Duyệt & Lên lịch 20:00 ngay cả trên điện thoại
          ===================================================================== */}
      <div className="fixed bottom-0 inset-x-0 lg:left-64 z-30 glass-bar border-t px-4 sm:px-6 py-3">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="hidden sm:flex items-center gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
            <CalendarCheck2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Giờ xuất bản mục tiêu: <b className="tabular-nums" style={{ color: "var(--text-primary)" }}>{task.scheduledTimeDisplay}</b> (Asia/Ho_Chi_Minh)
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              disabled={!editable}
              onClick={() => saveTaskDraftProgress(task.id)}
              className="btn-surface px-3.5 py-2 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Lưu nháp</span>
            </button>

            {task.status !== "CHỜ_DUYỆT" &&
              task.status !== "ĐÃ_LÊN_LỊCH" &&
              task.status !== "ĐÃ_ĐĂNG" && (
                <button
                  type="button"
                  disabled={!editable}
                  onClick={() => transitionTaskStatus(task.id, "CHỜ_DUYỆT")}
                  className="btn-surface px-3.5 py-2 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 text-violet-400"
                >
                  <Send className="w-4 h-4" />
                  <span>Gửi duyệt</span>
                </button>
              )}

            {task.status === "ĐÃ_LÊN_LỊCH" ? (
              <>
                <a
                  href={settings.facebookGroupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-surface px-3.5 py-2 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
                >
                  <span>Mở Group</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  disabled={!editable}
                  onClick={() => transitionTaskStatus(task.id, "ĐÃ_ĐĂNG")}
                  className="btn-primary-grad px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Đánh dấu đã đăng</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={!editable || task.status === "ĐÃ_ĐĂNG"}
                onClick={() => transitionTaskStatus(task.id, "ĐÃ_LÊN_LỊCH")}
                className="btn-primary-grad px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5 flex-1 sm:flex-initial justify-center"
              >
                <CalendarCheck2 className="w-4 h-4" />
                <span>Duyệt &amp; Lên lịch 20:00</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
