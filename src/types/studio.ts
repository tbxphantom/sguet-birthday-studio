/**
 * ============================================================================
 * SGUET BIRTHDAY STUDIO — MÔ HÌNH DỮ LIỆU & STATE MACHINE CỐT LÕI
 * Thiết kế sẵn sàng ánh xạ 1:1 sang Prisma / PostgreSQL ở Giai đoạn 3–4.
 * ============================================================================
 */

export type TaskStatus =
  | "CHƯA_ĐẾN_HẠN"
  | "CHỜ_Ý_TƯỞNG"
  | "ĐANG_SOẠN"
  | "CHỜ_DUYỆT"
  | "ĐÃ_DUYỆT"
  | "ĐÃ_LÊN_LỊCH"
  | "ĐÃ_ĐĂNG"
  | "ĐĂNG_LỖI"
  | "ĐÃ_HỦY";

export type ToneStyle = "am_ap" | "vui_ve" | "trang_trong";

export type UserRole = "ADMIN" | "EDITOR" | "VIEWER";

export type PublisherMode = "REMINDER_1945" | "AUTO_WEBHOOK";

export type PronounType = "anh" | "chị";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  avatarColor: string;
}

export interface Member {
  id: string;
  sheetRow: number;
  fullName: string;
  firstName: string;
  /** Định dạng chuẩn DD/MM/YYYY */
  dob: string;
  birthDay: number;
  birthMonth: number;
  birthYear?: number;
  /** Thế hệ CLB: S0..S13 */
  generation: string;
  /** Ban chuyên môn: Truyền thông, Sự kiện, Đối ngoại, Nhân sự, Hậu cần - Kỹ thuật */
  department: string;
  classFaculty: string;
  pronoun: PronounType;
  facebookUrl: string;
  avatarUrl: string;
  email?: string;
  /** Số ngày còn lại tính theo Asia/Ho_Chi_Minh (xử lý cả 29/02 -> 28/02 năm thường) */
  daysUntilBirthday: number;
  /** Ngày sinh nhật thực tế trong kỳ này (DD/MM/YYYY) */
  celebrationDateDisplay: string;
}

export interface ContentDraft {
  id: string;
  taskId: string;
  variantIndex: 1 | 2 | 3;
  label: string;
  tone: ToneStyle;
  content: string;
  createdAt: string;
}

export interface FramePlaceholderLayout {
  aspectRatio: "1:1" | "4:5";
  avatarShape: "circle" | "rounded" | "square";
  accentFrom: string;
  accentTo: string;
  bgSurface: string;
}

export interface Frame {
  id: string;
  name: string;
  departmentTag: string;
  styleTag: string;
  aspectRatio: "1:1" | "4:5";
  lastUsedDaysAgo?: number;
  layout: FramePlaceholderLayout;
}

export interface ActivityLog {
  id: string;
  taskId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  detail?: string;
  timestamp: string;
}

export interface PostSchedule {
  id: string;
  taskId: string;
  /** Luôn mặc định 20:00 Asia/Ho_Chi_Minh đúng ngày sinh nhật */
  scheduledAtDisplay: string;
  reminderAtDisplay: string;
  mode: PublisherMode;
  retryCount: number;
  status: "PENDING" | "SENT" | "FAILED" | "CANCELLED";
}

export interface NotificationLog {
  id: string;
  taskId?: string;
  channel: "IN_APP" | "TELEGRAM" | "EMAIL" | "WEBHOOK";
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface BirthdayTask {
  id: string;
  memberId: string;
  status: TaskStatus;
  /** Ý tưởng do ban phụ trách đóng góp ở bước T-3 */
  ideaNote: string;
  ideaSubmittedBy?: string;
  ideaSkipped: boolean;
  ideaDeadlineDisplay: string;
  tone: ToneStyle;
  drafts: ContentDraft[];
  selectedDraftId: string;
  /** Nội dung cuối cùng (có thể đã sửa tay từ phương án AI đã chọn) */
  finalContent: string;
  selectedFrameId: string;
  exportedImageUrl?: string;
  customUploadedAvatar?: string;
  approvedBy?: string;
  approvedAt?: string;
  /** Giờ lên lịch đăng Facebook Private Group (mặc định 20:00 DD/MM/YYYY GMT+7) */
  scheduledTimeDisplay: string;
  publishedAt?: string;
  updatedAt: string;
}

export interface Settings {
  googleSheetUrl: string;
  publisherMode: PublisherMode;
  facebookGroupUrl: string;
  advanceDays: number;
  cronIdeaTime: string;
  ideaWaitHours: number;
  reminderPublishTime: string;
  publishTime: string;
  defaultTone: ToneStyle;
  aiModel: string;
}
