import {
  ActivityLog,
  BirthdayTask,
  Frame,
  Member,
  NotificationLog,
  Settings,
  TaskStatus,
  User,
} from "@/types/studio";
import { computeBirthdayCountdown, generateSguetDrafts } from "@/lib/sguet-ai";

/**
 * Tạo ảnh chân dung SVG minh họa nội bộ (data URI nhẹ, không phụ thuộc mạng ngoài)
 * cho những thành viên đã có ảnh; thành viên thiếu ảnh để chuỗi rỗng "" để kích hoạt
 * cảnh báo "Thiếu ảnh chân dung" & fallback avatar chữ cái đầu.
 */
function makePortraitDataUri(initials: string, bgFrom: string, bgTo: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgFrom}"/>
        <stop offset="100%" stop-color="${bgTo}"/>
      </linearGradient>
    </defs>
    <rect width="320" height="320" fill="url(#g)"/>
    <circle cx="160" cy="122" r="54" fill="rgba(255,255,255,0.24)"/>
    <path d="M68 286c16-54 56-82 92-82s76 28 92 82" fill="rgba(255,255,255,0.22)"/>
    <text x="160" y="138" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="38" fill="#ffffff">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const MOCK_USERS: User[] = [
  {
    id: "u_admin",
    name: "Trưởng ban Truyền thông (Admin)",
    email: "truyenthong.sguet@gmail.com",
    role: "ADMIN",
    department: "Truyền thông",
    avatarColor: "linear-gradient(135deg, #4F7CFF, #7C5CFF)",
  },
  {
    id: "u_editor_sk",
    name: "Phụ trách Ban Sự kiện (Editor)",
    email: "sukien.sguet@gmail.com",
    role: "EDITOR",
    department: "Sự kiện",
    avatarColor: "linear-gradient(135deg, #EC4899, #F97316)",
  },
  {
    id: "u_viewer",
    name: "Thành viên Ban Chủ nhiệm (Viewer)",
    email: "bcn.sguet@gmail.com",
    role: "VIEWER",
    avatarColor: "linear-gradient(135deg, #0EA5E9, #22C55E)",
  },
];

export const MOCK_FRAMES: Frame[] = [
  {
    id: "frame_media_indigo",
    name: "SGUET Truyền thông · Indigo Glow",
    departmentTag: "Truyền thông",
    styleTag: "Hiện đại",
    aspectRatio: "4:5",
    lastUsedDaysAgo: 9,
    layout: {
      aspectRatio: "4:5",
      avatarShape: "circle",
      accentFrom: "#4F7CFF",
      accentTo: "#7C5CFF",
      bgSurface: "#0F1734",
    },
  },
  {
    id: "frame_festive_coral",
    name: "SGUET Festive · Hồng Cam Rực Rỡ",
    departmentTag: "Đối ngoại",
    styleTag: "Năng động",
    aspectRatio: "1:1",
    lastUsedDaysAgo: 12,
    layout: {
      aspectRatio: "1:1",
      avatarShape: "rounded",
      accentFrom: "#FF5C93",
      accentTo: "#FF9A4D",
      bgSurface: "#1F122B",
    },
  },
  {
    id: "frame_event_emerald",
    name: "SGUET Sự kiện · Spotlight Emerald",
    departmentTag: "Sự kiện",
    styleTag: "Sân khấu",
    aspectRatio: "4:5",
    lastUsedDaysAgo: 15,
    layout: {
      aspectRatio: "4:5",
      avatarShape: "circle",
      accentFrom: "#10B981",
      accentTo: "#3B82F6",
      bgSurface: "#0D2229",
    },
  },
  {
    id: "frame_classic_gold",
    name: "SGUET Gia Phả · Tinh Khôi",
    departmentTag: "Tất cả ban",
    styleTag: "Trang trọng",
    aspectRatio: "1:1",
    lastUsedDaysAgo: 4,
    layout: {
      aspectRatio: "1:1",
      avatarShape: "rounded",
      accentFrom: "#F59E0B",
      accentTo: "#EC4899",
      bgSurface: "#1B1830",
    },
  },
];

/**
 * Xây dựng 6 thành viên mẫu động theo ngày hiện tại để luôn đảm bảo:
 * - 1 người HÔM NAY SINH NHẬT (0 ngày)
 * - 2 người còn 2 ngày (T-2)
 * - 2 người còn 3 ngày (T-3)
 * - 1 người còn 6 ngày (Chưa đến hạn)
 * Kèm đầy đủ các trường hợp thiếu Ban, thiếu Link Facebook, thiếu Ảnh chân dung.
 */
export function createInitialStudioData(now: Date = new Date()): {
  members: Member[];
  tasks: BirthdayTask[];
  activities: ActivityLog[];
  notifications: NotificationLog[];
  settings: Settings;
} {
  const dateAtOffset = (offsetDays: number) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offsetDays);
    return {
      day: d.getDate(),
      month: d.getMonth() + 1,
    };
  };

  const d0 = dateAtOffset(0);
  const d2 = dateAtOffset(2);
  const d3 = dateAtOffset(3);
  const d6 = dateAtOffset(6);

  const fmtDob = (day: number, month: number, year: number) =>
    `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year}`;

  const rawMembers: Omit<Member, "daysUntilBirthday" | "celebrationDateDisplay">[] = [
    {
      id: "mem_trang_s3",
      sheetRow: 99,
      fullName: "Lê Quỳnh Trang",
      firstName: "Trang",
      dob: fmtDob(d0.day, d0.month, 1995),
      birthDay: d0.day,
      birthMonth: d0.month,
      birthYear: 1995,
      generation: "S3",
      department: "Đối ngoại",
      classFaculty: "K59N · Khoa Công nghệ Thông tin",
      pronoun: "chị",
      facebookUrl: "", // Thiếu Link Facebook
      avatarUrl: makePortraitDataUri("QT", "#FF5C93", "#FF9A4D"),
      email: "quynhtrang.sguet@gmail.com",
    },
    {
      id: "mem_quan_s11",
      sheetRow: 245,
      fullName: "Trần Minh Quân",
      firstName: "Quân",
      dob: fmtDob(d2.day, d2.month, 2003),
      birthDay: d2.day,
      birthMonth: d2.month,
      birthYear: 2003,
      generation: "S11",
      department: "Sự kiện",
      classFaculty: "K66CB · Khoa Công nghệ Thông tin",
      pronoun: "anh",
      facebookUrl: "https://www.facebook.com/groups/3811021055857781/user/100028491029384/",
      avatarUrl: makePortraitDataUri("MQ", "#10B981", "#3B82F6"),
      email: "minhquan.uet@gmail.com",
    },
    {
      id: "mem_dao_s4",
      sheetRow: 114,
      fullName: "Nguyễn Văn Đạo",
      firstName: "Đạo",
      dob: fmtDob(d2.day, d2.month, 1996),
      birthDay: d2.day,
      birthMonth: d2.month,
      birthYear: 1996,
      generation: "S4",
      department: "", // Thiếu Ban
      classFaculty: "K59H · Khoa Cơ học Kỹ thuật & Tự động hóa",
      pronoun: "anh",
      facebookUrl: "", // Thiếu Link FB
      avatarUrl: "", // Thiếu Ảnh chân dung
      email: "hoangdaok59uet@gmail.com",
    },
    {
      id: "mem_an_s11",
      sheetRow: 252,
      fullName: "Nguyễn Khắc An",
      firstName: "An",
      dob: fmtDob(d3.day, d3.month, 2003),
      birthDay: d3.day,
      birthMonth: d3.month,
      birthYear: 2003,
      generation: "S11",
      department: "Truyền thông",
      classFaculty: "K66CA · Khoa Công nghệ Thông tin",
      pronoun: "anh",
      facebookUrl: "https://www.facebook.com/groups/3811021055857781/user/100014239770496/",
      avatarUrl: makePortraitDataUri("KA", "#4F7CFF", "#7C5CFF"),
      email: "khacan.sguet@gmail.com",
    },
    {
      id: "mem_ngoc_s12",
      sheetRow: 310,
      fullName: "Phạm Vũ Bảo Ngọc",
      firstName: "Ngọc",
      dob: fmtDob(d3.day, d3.month, 2004),
      birthDay: d3.day,
      birthMonth: d3.month,
      birthYear: 2004,
      generation: "S12",
      department: "Nhân sự",
      classFaculty: "K67E · Khoa Điện tử Viễn thông",
      pronoun: "chị",
      facebookUrl: "https://www.facebook.com/groups/3811021055857781/user/10005112398821/",
      avatarUrl: "", // Thiếu Ảnh chân dung
      email: "baongoc.sguet@gmail.com",
    },
    {
      id: "mem_huan_s4",
      sheetRow: 108,
      fullName: "Phan Đức Huân",
      firstName: "Huân",
      dob: fmtDob(d6.day, d6.month, 1996),
      birthDay: d6.day,
      birthMonth: d6.month,
      birthYear: 1996,
      generation: "S4",
      department: "Hậu cần - Kỹ thuật",
      classFaculty: "K60ĐA · Khoa Điện tử Viễn thông",
      pronoun: "anh",
      facebookUrl: "", // Thiếu Link FB
      avatarUrl: "", // Thiếu Ảnh
      email: "phanduchuan2706@gmail.com",
    },
  ];

  const members: Member[] = rawMembers.map((m) => {
    const { daysUntil, celebrationDateDisplay } = computeBirthdayCountdown(
      m.birthDay,
      m.birthMonth,
      now
    );
    return {
      ...m,
      daysUntilBirthday: daysUntil,
      celebrationDateDisplay,
    };
  });

  const buildTask = (
    id: string,
    member: Member,
    status: TaskStatus,
    tone: "am_ap" | "vui_ve" | "trang_trong",
    ideaNote: string,
    frameId: string,
    extra?: Partial<BirthdayTask>
  ): BirthdayTask => {
    const drafts = generateSguetDrafts(member, tone, ideaNote, id);
    return {
      id,
      memberId: member.id,
      status,
      ideaNote,
      ideaSkipped: false,
      ideaDeadlineDisplay: "09:00 ngày mai (24h)",
      tone,
      drafts,
      selectedDraftId: drafts[0].id,
      finalContent: drafts[0].content,
      selectedFrameId: frameId,
      scheduledTimeDisplay: `20:00 · ${member.celebrationDateDisplay}`,
      updatedAt: "Hôm nay, 09:15",
      ...extra,
    };
  };

  const tasks: BirthdayTask[] = [
    buildTask(
      "task_trang_s3",
      members[0],
      "ĐÃ_LÊN_LỊCH",
      "am_ap",
      "Chị Trang S3 Đối ngoại luôn nhiệt tình kết nối anh chị cựu thành viên trong các dịp sinh nhật CLB.",
      "frame_festive_coral",
      {
        ideaSubmittedBy: "Ban Đối ngoại",
        approvedBy: "Trưởng ban Truyền thông",
        approvedAt: "Hôm qua, 21:10",
        updatedAt: "Hôm nay, 08:30",
      }
    ),
    buildTask(
      "task_quan_s11",
      members[1],
      "CHỜ_DUYỆT",
      "vui_ve",
      "Luôn có mặt sớm nhất mỗi dịp chạy sân khấu SGUET và khuấy động không khí cả đội hậu trường.",
      "frame_event_emerald",
      {
        ideaSubmittedBy: "Phụ trách Ban Sự kiện",
        updatedAt: "Hôm nay, 10:20",
      }
    ),
    buildTask(
      "task_dao_s4",
      members[2],
      "CHỜ_Ý_TƯỞNG",
      "am_ap",
      "",
      "frame_classic_gold",
      {
        updatedAt: "Hôm nay, 09:00 (Cron T-2)",
      }
    ),
    buildTask(
      "task_an_s11",
      members[3],
      "ĐANG_SOẠN",
      "am_ap",
      "",
      "frame_media_indigo",
      {
        ideaSkipped: true,
        updatedAt: "Hôm nay, 11:05",
      }
    ),
    buildTask(
      "task_ngoc_s12",
      members[4],
      "CHỜ_Ý_TƯỞNG",
      "am_ap",
      "",
      "frame_festive_coral",
      {
        updatedAt: "Hôm nay, 09:00 (Cron T-3)",
      }
    ),
    buildTask(
      "task_huan_s4",
      members[5],
      "CHƯA_ĐẾN_HẠN",
      "trang_trong",
      "",
      "frame_classic_gold",
      {
        updatedAt: "Đồng bộ từ Gia Phả Sheet",
      }
    ),
  ];

  const activities: ActivityLog[] = [
    {
      id: "act_1",
      taskId: "task_an_s11",
      actorName: "Trưởng ban Truyền thông",
      actorRole: "ADMIN",
      action: "Chọn chế độ AI tự sáng tạo",
      detail: "Đã sinh 3 phương án chuẩn mẫu S11 Truyền thông cho Nguyễn Khắc An",
      timestamp: "11:05 hôm nay",
    },
    {
      id: "act_2",
      taskId: "task_quan_s11",
      actorName: "Phụ trách Ban Sự kiện",
      actorRole: "EDITOR",
      action: "Gửi duyệt bài chúc & khung ảnh",
      detail: "Đã nhập ý tưởng kỷ niệm chạy sân khấu cho Trần Minh Quân",
      timestamp: "10:20 hôm nay",
    },
    {
      id: "act_3",
      taskId: "task_ngoc_s12",
      actorName: "Hệ thống Cron (09:00 GMT+7)",
      actorRole: "ADMIN",
      action: "Khởi tạo tác vụ T-3 & Gửi thông báo hỏi ý tưởng",
      detail: "Đã gửi thông báo tới Ban Nhân sự cho Phạm Vũ Bảo Ngọc",
      timestamp: "09:00 hôm nay",
    },
    {
      id: "act_4",
      taskId: "task_trang_s3",
      actorName: "Trưởng ban Truyền thông",
      actorRole: "ADMIN",
      action: "Duyệt bài & Đưa vào hàng đợi 20:00",
      detail: "Chế độ Nhắc đăng 19:45 cho Lê Quỳnh Trang (Hôm nay sinh nhật)",
      timestamp: "21:10 hôm qua",
    },
  ];

  const notifications: NotificationLog[] = [
    {
      id: "noti_1",
      taskId: "task_ngoc_s12",
      channel: "TELEGRAM",
      title: "Hỏi ý tưởng T-3: Phạm Vũ Bảo Ngọc (S12 Nhân sự)",
      message: "Bạn có ý tưởng gì cho lời chúc của Ngọc không? Hạn phản hồi 24h trước khi AI tự sáng tạo.",
      createdAt: "09:00",
      read: false,
    },
    {
      id: "noti_2",
      taskId: "task_quan_s11",
      channel: "IN_APP",
      title: "Bài chờ duyệt: Trần Minh Quân (S11 Sự kiện)",
      message: "Ban Sự kiện đã hoàn tất nháp nội dung và chọn frame Spotlight Emerald.",
      createdAt: "10:20",
      read: false,
    },
    {
      id: "noti_3",
      taskId: "task_trang_s3",
      channel: "IN_APP",
      title: "Lịch đăng 20:00 tối nay: Lê Quỳnh Trang (S3 Đối ngoại)",
      message: "Hệ thống sẽ gửi nhắc đăng lúc 19:45 kèm nút tải ảnh & mở Facebook Private Group.",
      createdAt: "08:00",
      read: true,
    },
  ];

  const settings: Settings = {
    googleSheetUrl: "https://docs.google.com/spreadsheets/d/gia-pha-sguet-demo/edit#gid=0",
    publisherMode: "REMINDER_1945",
    facebookGroupUrl: "https://www.facebook.com/groups/3811021055857781",
    advanceDays: 3,
    cronIdeaTime: "09:00",
    ideaWaitHours: 24,
    reminderPublishTime: "19:45",
    publishTime: "20:00",
    defaultTone: "am_ap",
    aiModel: "gemini-2.5-flash",
  };

  return { members, tasks, activities, notifications, settings };
}

export const STATUS_META: Record<
  TaskStatus,
  { label: string; stepIndex: number; badgeClass: string; dotColor: string }
> = {
  CHƯA_ĐẾN_HẠN: {
    label: "Chưa đến hạn",
    stepIndex: 0,
    badgeClass: "badge-neutral",
    dotColor: "#64748B",
  },
  CHỜ_Ý_TƯỞNG: {
    label: "Chờ ý tưởng",
    stepIndex: 1,
    badgeClass: "badge-warning",
    dotColor: "#F59E0B",
  },
  ĐANG_SOẠN: {
    label: "Đang soạn AI",
    stepIndex: 2,
    badgeClass: "badge-info",
    dotColor: "#38BDF8",
  },
  CHỜ_DUYỆT: {
    label: "Chờ duyệt",
    stepIndex: 4,
    badgeClass: "badge-purple",
    dotColor: "#A78BFA",
  },
  ĐÃ_DUYỆT: {
    label: "Đã duyệt",
    stepIndex: 4,
    badgeClass: "badge-success",
    dotColor: "#22C55E",
  },
  ĐÃ_LÊN_LỊCH: {
    label: "Đã lên lịch 20:00",
    stepIndex: 5,
    badgeClass: "badge-primary",
    dotColor: "#4F7CFF",
  },
  ĐÃ_ĐĂNG: {
    label: "Đã đăng Group",
    stepIndex: 6,
    badgeClass: "badge-success",
    dotColor: "#22C55E",
  },
  ĐĂNG_LỖI: {
    label: "Đăng lỗi",
    stepIndex: 5,
    badgeClass: "badge-danger",
    dotColor: "#EF4444",
  },
  ĐÃ_HỦY: {
    label: "Đã hủy",
    stepIndex: 0,
    badgeClass: "badge-neutral",
    dotColor: "#94A3B8",
  },
};
