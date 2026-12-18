"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  ActivityLog,
  BirthdayTask,
  Frame,
  Member,
  NotificationLog,
  PronounType,
  Settings,
  TaskStatus,
  ToneStyle,
  User,
} from "@/types/studio";
import { createInitialStudioData, MOCK_FRAMES, MOCK_USERS } from "@/lib/mock-data";
import { generateSguetDrafts } from "@/lib/sguet-ai";

interface ToastItem {
  id: string;
  type: "success" | "warning" | "error";
  message: string;
}

interface StudioContextValue {
  ready: boolean;
  theme: "dark" | "light";
  toggleTheme: () => void;
  currentUser: User;
  users: User[];
  switchUserRole: (userId: string) => void;
  canEditTask: (memberDept: string) => boolean;
  members: Member[];
  tasks: BirthdayTask[];
  frames: Frame[];
  activities: ActivityLog[];
  notifications: NotificationLog[];
  settings: Settings;
  toasts: ToastItem[];
  pushToast: (message: string, type?: "success" | "warning" | "error") => void;
  markAllNotificationsRead: () => void;
  syncFromSheetMock: () => Promise<void>;
  patchMemberInfo: (
    memberId: string,
    patch: Partial<Pick<Member, "department" | "pronoun" | "facebookUrl" | "dob" | "avatarUrl">>
  ) => void;
  submitIdeaForTask: (taskId: string, ideaNote: string) => void;
  skipIdeaLetAICreate: (taskId: string) => void;
  regenerateTaskDrafts: (taskId: string, tone: ToneStyle, ideaOverride?: string) => void;
  selectTaskDraft: (taskId: string, draftId: string) => void;
  updateTaskFinalContent: (taskId: string, text: string) => void;
  selectTaskFrame: (taskId: string, frameId: string) => void;
  uploadTaskMemberPhoto: (taskId: string, dataUri: string) => void;
  transitionTaskStatus: (taskId: string, nextStatus: TaskStatus, note?: string) => void;
  saveTaskDraftProgress: (taskId: string) => void;
}

const StudioContext = createContext<StudioContextValue | null>(null);

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => createInitialStudioData(new Date()), []);
  const [ready, setReady] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [currentUser, setCurrentUser] = useState<User>(MOCK_USERS[0]);
  const [members, setMembers] = useState<Member[]>(initial.members);
  const [tasks, setTasks] = useState<BirthdayTask[]>(initial.tasks);
  const [frames] = useState<Frame[]>(MOCK_FRAMES);
  const [activities, setActivities] = useState<ActivityLog[]>(initial.activities);
  const [notifications, setNotifications] = useState<NotificationLog[]>(initial.notifications);
  const [settings] = useState<Settings>(initial.settings);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("sguet_studio_theme");
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
        document.documentElement.setAttribute("data-theme", savedTheme);
      } else {
        document.documentElement.setAttribute("data-theme", "dark");
      }
    } catch {
      document.documentElement.setAttribute("data-theme", "dark");
    }
    const timer = setTimeout(() => setReady(true), 180);
    return () => clearTimeout(timer);
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("sguet_studio_theme", next);
    } catch {}
  };

  const pushToast = (message: string, type: "success" | "warning" | "error" = "success") => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const appendActivity = (taskId: string, action: string, detail?: string) => {
    const timeStr = new Date().toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const entry: ActivityLog = {
      id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      taskId,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      action,
      detail,
      timestamp: `${timeStr} hôm nay`,
    };
    setActivities((prev) => [entry, ...prev]);
  };

  const switchUserRole = (userId: string) => {
    const found = MOCK_USERS.find((u) => u.id === userId);
    if (found) {
      setCurrentUser(found);
      pushToast(`Đã chuyển góc nhìn phân quyền sang: ${found.name}`, "success");
    }
  };

  const canEditTask = (memberDept: string): boolean => {
    if (currentUser.role === "ADMIN") return true;
    if (currentUser.role === "VIEWER") return false;
    // Editor: được phép sửa tác vụ của ban mình hoặc tác vụ chưa gắn Ban
    if (!memberDept.trim() || !currentUser.department) return true;
    return currentUser.department.toLowerCase() === memberDept.trim().toLowerCase();
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const syncFromSheetMock = async () => {
    await new Promise((r) => setTimeout(r, 550));
    pushToast("Đã đồng bộ dữ liệu Gia Phả SGUET (6 thành viên, phát hiện 4 hồ sơ thiếu thông tin)");
  };

  const patchMemberInfo = (
    memberId: string,
    patch: Partial<Pick<Member, "department" | "pronoun" | "facebookUrl" | "dob" | "avatarUrl">>
  ) => {
    if (currentUser.role === "VIEWER") {
      pushToast("Tài khoản Viewer chỉ có quyền xem, không thể chỉnh sửa dữ liệu", "warning");
      return;
    }

    let updatedMember: Member | null = null;
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== memberId) return m;
        updatedMember = {
          ...m,
          ...patch,
          pronoun: (patch.pronoun as PronounType) || m.pronoun,
        };
        return updatedMember;
      })
    );

    // Tự động sinh lại 3 phương án AI để cập nhật đúng Khóa/Ban/Xưng hô/Tag Facebook mới
    if (updatedMember) {
      const targetMember: Member = updatedMember;
      setTasks((prev) =>
        prev.map((t) => {
          if (t.memberId !== memberId) return t;
          const freshDrafts = generateSguetDrafts(targetMember, t.tone, t.ideaNote, t.id);
          appendActivity(
            t.id,
            "Bổ sung thông tin thành viên & cập nhật bài viết",
            `Ban: ${targetMember.department || "Chưa rõ"} · Xưng hô: ${targetMember.pronoun}`
          );
          return {
            ...t,
            drafts: freshDrafts,
            selectedDraftId: freshDrafts[0].id,
            finalContent: freshDrafts[0].content,
            updatedAt: "Vừa xong",
          };
        })
      );
      pushToast(`Đã cập nhật hồ sơ ${targetMember.fullName} & đồng bộ lại bài chúc`);
    }
  };

  const submitIdeaForTask = (taskId: string, ideaNote: string) => {
    const task = tasks.find((t) => t.id === taskId);
    const member = members.find((m) => m.id === task?.memberId);
    if (!task || !member) return;
    if (!canEditTask(member.department)) {
      pushToast("Bạn không có quyền sửa tác vụ của ban khác", "warning");
      return;
    }

    const freshDrafts = generateSguetDrafts(member, task.tone, ideaNote, task.id);
    setTasks((prev) =>
      prev.map((t) =>
        t.id !== taskId
          ? t
          : {
              ...t,
              ideaNote,
              ideaSkipped: false,
              ideaSubmittedBy: currentUser.name,
              status: t.status === "CHỜ_Ý_TƯỞNG" || t.status === "CHƯA_ĐẾN_HẠN" ? "ĐANG_SOẠN" : t.status,
              drafts: freshDrafts,
              selectedDraftId: freshDrafts[0].id,
              finalContent: freshDrafts[0].content,
              updatedAt: "Vừa xong",
            }
      )
    );
    appendActivity(taskId, "Gửi ý tưởng kỷ niệm & tạo 3 phương án AI", ideaNote || "Không có ghi chú");
    pushToast("AI đã soạn 3 phương án lời chúc từ ý tưởng của bạn");
  };

  const skipIdeaLetAICreate = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    const member = members.find((m) => m.id === task?.memberId);
    if (!task || !member) return;
    if (!canEditTask(member.department)) {
      pushToast("Bạn không có quyền thao tác trên tác vụ này", "warning");
      return;
    }

    const freshDrafts = generateSguetDrafts(member, task.tone, "", task.id);
    setTasks((prev) =>
      prev.map((t) =>
        t.id !== taskId
          ? t
          : {
              ...t,
              ideaNote: "",
              ideaSkipped: true,
              status: "ĐANG_SOẠN",
              drafts: freshDrafts,
              selectedDraftId: freshDrafts[0].id,
              finalContent: freshDrafts[0].content,
              updatedAt: "Vừa xong",
            }
      )
    );
    appendActivity(taskId, "Bỏ qua bước ý tưởng — để AI tự sáng tạo theo mẫu chuẩn SGUET");
    pushToast("Đã bỏ qua ý tưởng — AI đã sinh 3 phương án chuẩn SGUET");
  };

  const regenerateTaskDrafts = (taskId: string, tone: ToneStyle, ideaOverride?: string) => {
    const task = tasks.find((t) => t.id === taskId);
    const member = members.find((m) => m.id === task?.memberId);
    if (!task || !member) return;
    if (!canEditTask(member.department)) {
      pushToast("Chế độ chỉ xem hoặc khác ban phụ trách", "warning");
      return;
    }

    const ideaToUse = ideaOverride !== undefined ? ideaOverride : task.ideaNote;
    const freshDrafts = generateSguetDrafts(member, tone, ideaToUse, task.id);
    setTasks((prev) =>
      prev.map((t) =>
        t.id !== taskId
          ? t
          : {
              ...t,
              tone,
              ideaNote: ideaToUse,
              status: t.status === "CHỜ_Ý_TƯỞNG" ? "ĐANG_SOẠN" : t.status,
              drafts: freshDrafts,
              selectedDraftId: freshDrafts[0].id,
              finalContent: freshDrafts[0].content,
              updatedAt: "Vừa xong",
            }
      )
    );
    const toneName = tone === "am_ap" ? "Ấm áp" : tone === "vui_ve" ? "Vui vẻ" : "Trang trọng";
    appendActivity(taskId, `Sinh lại 3 phương án AI (giọng văn: ${toneName})`);
    pushToast(`Đã sinh lại 3 phương án lời chúc (giọng ${toneName})`);
  };

  const selectTaskDraft = (taskId: string, draftId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const found = t.drafts.find((d) => d.id === draftId);
        if (!found) return t;
        return {
          ...t,
          selectedDraftId: draftId,
          finalContent: found.content,
          updatedAt: "Vừa xong",
        };
      })
    );
  };

  const updateTaskFinalContent = (taskId: string, text: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, finalContent: text, updatedAt: "Vừa xong" } : t))
    );
  };

  const selectTaskFrame = (taskId: string, frameId: string) => {
    const frame = frames.find((f) => f.id === frameId);
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, selectedFrameId: frameId, updatedAt: "Vừa xong" } : t))
    );
    if (frame) {
      appendActivity(taskId, `Đổi frame ảnh sinh nhật sang "${frame.name}"`);
      pushToast(`Đã áp dụng frame: ${frame.name}`);
    }
  };

  const uploadTaskMemberPhoto = (taskId: string, dataUri: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, customUploadedAvatar: dataUri, updatedAt: "Vừa xong" } : t
      )
    );
    appendActivity(taskId, "Tải ảnh chân dung mới cho thành viên");
    pushToast("Đã tải ảnh thành viên & ghép tự động vào khung Frame");
  };

  const saveTaskDraftProgress = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    const member = members.find((m) => m.id === task?.memberId);
    if (!task || !member) return;
    if (!canEditTask(member.department)) {
      pushToast("Tài khoản hiện tại không có quyền lưu chỉnh sửa", "warning");
      return;
    }
    appendActivity(taskId, "Lưu bản nháp nội dung & cấu hình khung ảnh");
    pushToast("Đã lưu bản nháp tác vụ thành công");
  };

  const transitionTaskStatus = (taskId: string, nextStatus: TaskStatus, note?: string) => {
    const task = tasks.find((t) => t.id === taskId);
    const member = members.find((m) => m.id === task?.memberId);
    if (!task || !member) return;
    if (!canEditTask(member.department)) {
      pushToast("Bạn không có quyền thay đổi trạng thái tác vụ này", "warning");
      return;
    }

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const patch: Partial<BirthdayTask> = {
          status: nextStatus,
          updatedAt: "Vừa xong",
        };
        if (nextStatus === "ĐÃ_LÊN_LỊCH" || nextStatus === "ĐÃ_DUYỆT") {
          patch.approvedBy = currentUser.name;
          patch.approvedAt = "Vừa xong";
        }
        if (nextStatus === "ĐÃ_ĐĂNG") {
          patch.publishedAt = "Vừa xong";
        }
        return { ...t, ...patch };
      })
    );

    const statusMsgMap: Partial<Record<TaskStatus, string>> = {
      CHỜ_DUYỆT: `Đã gửi duyệt bài chúc của ${member.fullName}`,
      ĐÃ_LÊN_LỊCH: `Đã duyệt & lên lịch đăng Group lúc ${task.scheduledTimeDisplay} (GMT+7)`,
      ĐÃ_ĐĂNG: `Đã đánh dấu hoàn tất đăng bài cho ${member.fullName}`,
      ĐANG_SOẠN: `Đã chuyển tác vụ của ${member.fullName} về trạng thái Đang soạn`,
      ĐÃ_HỦY: `Đã hủy lịch đăng bài của ${member.fullName}`,
    };

    appendActivity(taskId, `Chuyển trạng thái → ${nextStatus}`, note || task.scheduledTimeDisplay);
    pushToast(statusMsgMap[nextStatus] || `Đã chuyển trạng thái sang ${nextStatus}`);
  };

  return (
    <StudioContext.Provider
      value={{
        ready,
        theme,
        toggleTheme,
        currentUser,
        users: MOCK_USERS,
        switchUserRole,
        canEditTask,
        members,
        tasks,
        frames,
        activities,
        notifications,
        settings,
        toasts,
        pushToast,
        markAllNotificationsRead,
        syncFromSheetMock,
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
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error("useStudio phải được dùng bên trong StudioProvider");
  }
  return ctx;
}
