import { ContentDraft, Member, ToneStyle } from "@/types/studio";

/**
 * Kiểm tra năm nhuận phục vụ quy tắc 29/02 -> 28/02 ở năm không nhuận.
 */
export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Tính số ngày còn lại đến sinh nhật theo múi giờ Asia/Ho_Chi_Minh.
 * Thành viên sinh ngày 29/02 sẽ được lên lịch chúc vào 28/02 nếu năm hiện tại không nhuận.
 */
export function computeBirthdayCountdown(
  birthDay: number,
  birthMonth: number,
  referenceDate: Date
): { daysUntil: number; celebrationDateDisplay: string } {
  const startOfRef = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  for (const offset of [0, 1]) {
    const targetYear = startOfRef.getFullYear() + offset;
    const effectiveDay =
      birthMonth === 2 && birthDay === 29 && !isLeapYear(targetYear) ? 28 : birthDay;
    const targetDate = new Date(targetYear, birthMonth - 1, effectiveDay);
    const diffMs = targetDate.getTime() - startOfRef.getTime();
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays >= 0) {
      const dd = String(effectiveDay).padStart(2, "0");
      const mm = String(birthMonth).padStart(2, "0");
      return {
        daysUntil: diffDays,
        celebrationDateDisplay: `${dd}/${mm}/${targetYear}`,
      };
    }
  }

  return { daysUntil: 0, celebrationDateDisplay: "" };
}

/**
 * Trả về danh sách các trường dữ liệu còn thiếu của thành viên để gắn chip cảnh báo.
 */
export function getMemberMissingFields(member: Member, overrideAvatar?: string): string[] {
  const missing: string[] = [];
  if (!member.dob) missing.push("Ngày sinh");
  if (!member.department.trim()) missing.push("Ban");
  if (!member.facebookUrl.trim()) missing.push("Link Facebook");
  if (!member.avatarUrl.trim() && !(overrideAvatar || "").trim()) missing.push("Ảnh chân dung");
  return missing;
}

/**
 * ============================================================================
 * BỘ SINH NỘI DUNG BÀI CHÚC SGUET (FEW-SHOT ENGINE)
 * Tuân thủ nghiêm ngặt quy tắc Mục 3:
 * - Xưng hô đúng anh/chị, CHÀNG TRAI / CÔ GÁI
 * - Nhắc đúng Khóa (S-gen) và Ban (fallback an toàn sang Đại gia đình SGUET nếu thiếu Ban)
 * - Gắn tag [Tên](link_facebook) nếu có
 * - Tiêu đề IN HOA kết thúc bằng "!!!"
 * - Câu kết "HAPPY BIRTHDAY [ANH/CHỊ] [HỌ TÊN IN HOA]!"
 * - Tuyệt đối không bịa thông tin cá nhân ngoài dữ liệu + ý tưởng ban phụ trách nhập
 * ============================================================================
 */
export function generateSguetDrafts(
  member: Member,
  tone: ToneStyle,
  ideaNote: string,
  taskId: string
): ContentDraft[] {
  const pronoun = member.pronoun;
  const pronounUpper = pronoun.toUpperCase();
  const personNounUpper = pronoun === "chị" ? "CÔ GÁI" : "CHÀNG TRAI";
  const firstName = member.firstName || member.fullName.trim().split(/\s+/).pop() || "bạn";
  const fullNameUpper = member.fullName.trim().toUpperCase();
  const dept = member.department.trim();
  const gen = member.generation.trim();

  const tagSegment = member.facebookUrl.trim()
    ? `[${firstName}](${member.facebookUrl.trim()})`
    : firstName;

  const houseUpper = dept ? `NHÀ ${dept.toUpperCase()}` : "ĐẠI GIA ĐÌNH SGUET";
  const genDeptLabel = dept
    ? [gen, dept].filter(Boolean).join(" ")
    : [gen, "SGUET"].filter(Boolean).join(" ");
  const houseLower = dept ? `nhà ${dept}` : "đại gia đình SGUET";

  const cleanIdea = ideaNote.trim();
  const nowStr = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });

  // Khối kỷ niệm dựa trên ý tưởng thật (nếu ban phụ trách nhập) hoặc câu chuẩn SGUET (không bịa đặt)
  const ideaSentenceV1 = cleanIdea
    ? `Nhắc đến ${pronoun} ${firstName} ở ${houseLower}, mọi người luôn nhớ ngay đến hình ảnh ${cleanIdea.charAt(0).toLowerCase() + cleanIdea.slice(1).replace(/[.!]+$/, "")}.`
    : `Là một trong những gương mặt của ${houseLower}, ${pronoun} ${firstName} đã cùng SGUET lưu giữ thêm thật nhiều khoảnh khắc và kỷ niệm đáng nhớ.`;

  const ideaSentenceV2 = cleanIdea
    ? `Cảm ơn ${pronoun} ${firstName} không chỉ vì những tháng ngày gắn bó cùng ${houseLower}, mà còn vì dấu ấn rất riêng: ${cleanIdea.replace(/[.!]+$/, "")}.`
    : `Cảm ơn ${pronoun} ${firstName} vì đã luôn là một mảnh ghép đáng quý của ${houseLower}, cùng SGUET đi qua biết bao mùa hoạt động đầy ắp kỷ niệm.`;

  const ideaSentenceV3 = cleanIdea
    ? `Dù ở bất kỳ hoạt động nào của ${houseLower}, ${pronoun} ${firstName} vẫn luôn ghi dấu ấn đậm nét — ${cleanIdea.replace(/[.!]+$/, "")}.`
    : `Đồng hành cùng ${houseLower}, nguồn năng lượng và sự gắn kết của ${pronoun} ${firstName} luôn mang đến thật nhiều cảm hứng cho mọi người xung quanh.`;

  // Điều chỉnh sắc thái câu chúc theo giọng văn được chọn
  const wishBlockByTone: Record<ToneStyle, [string, string, string]> = {
    am_ap: [
      `SGUET chúc ${pronoun} tuổi mới thật nhiều sức khỏe, niềm vui, học tập và công việc đều thuận lợi. Mong mọi dự định của ${pronoun} đều suôn sẻ, những điều tốt đẹp sẽ luôn tìm đến và mỗi ngày đều có thêm thật nhiều lý do để vui vẻ!`,
      `Bước sang tuổi mới, SGUET chúc ${pronoun} luôn bình an, giữ trọn ngọn lửa nhiệt huyết và gặp thật nhiều may mắn trên hành trình phía trước. Mong mỗi ngày trôi qua của ${pronoun} đều ngập tràn tiếng cười và sự ấm áp!`,
      `Tuổi mới gõ cửa, chúc ${pronoun} thật nhiều sức khỏe, vạn sự hanh thông và luôn tìm thấy niềm hạnh phúc trong từng dự định mình theo đuổi cùng những người thân yêu!`,
    ],
    vui_ve: [
      `Sang tuổi mới, SGUET chúc ${pronoun} luôn rực rỡ, tràn đầy năng lượng tích cực, mọi deadline hay thử thách đều vượt qua nhẹ tênh và ngày nào cũng ngập tràn niềm vui!`,
      `Tuổi mới chúc ${pronoun} bùng nổ hết nấc, học tập hay công việc đều "thuận buồm xuôi gió", nhận thật nhiều quà và luôn giữ nụ cười thật tươi trên môi!`,
      `Chúc ${pronoun} đón một tuổi mới tưng bừng, sức khỏe dồi dào, ý tưởng tuôn trào và có thêm thật nhiều chuyến đi, nhiều trải nghiệm đáng nhớ!`,
    ],
    trang_trong: [
      `Nhân dịp bước sang tuổi mới, SGUET xin gửi tới ${pronoun} lời chúc sức khỏe, hạnh phúc và thành công vững bước trên con đường học tập cũng như sự nghiệp đã chọn!`,
      `Kính chúc ${pronoun} tuổi mới dồi dào sức khỏe, vững vàng bản lĩnh, hoàn thành xuất sắc các mục tiêu đề ra và tiếp tục gặt hái nhiều dấu ấn mới!`,
      `SGUET trân trọng chúc ${pronoun} một tuổi mới an khang, thuận lợi trong mọi kế hoạch học tập, công tác và luôn giữ vững tinh thần nhiệt thành của người SGUET!`,
    ],
  };

  const [wish1, wish2, wish3] = wishBlockByTone[tone];

  // Phương án 1: Chuẩn mẫu gốc SGUET (khớp 1:1 mẫu chuẩn CLB khi không có idea riêng)
  const draft1 = [
    `THÊM MỘT TUỔI MỚI, THÊM MỘT NĂM RỰC RỠ CỦA ${personNounUpper} ${houseUpper}!!!`,
    `Hôm nay, hãy cùng SGUET gửi những lời chúc tốt đẹp nhất đến ${pronoun} ${tagSegment} – ${genDeptLabel} nhé!`,
    `${ideaSentenceV1} Nhân ngày đặc biệt này, mong rằng ${pronoun} sẽ luôn giữ được sự nhiệt huyết, tinh thần tích cực và tiếp tục có thêm nhiều trải nghiệm thú vị trên chặng đường phía trước!`,
    wish1,
    `HAPPY BIRTHDAY ${pronounUpper} ${fullNameUpper}!`,
  ].join("\n");

  // Phương án 2: Tri ân & Gắn kết kỷ niệm
  const draft2 = [
    `CHÚC MỪNG SINH NHẬT ${personNounUpper} ${houseUpper} – ${fullNameUpper}!!!`,
    `Ngày hôm nay thêm phần ý nghĩa khi đại gia đình SGUET cùng nhau gửi lời chúc mừng sinh nhật tới ${pronoun} ${tagSegment} – ${genDeptLabel}!`,
    `${ideaSentenceV2} Chặng đường phía trước chắc chắn sẽ còn thật nhiều cột mốc đáng tự hào đang chờ ${pronoun} chinh phục!`,
    wish2,
    `HAPPY BIRTHDAY ${pronounUpper} ${fullNameUpper}!`,
  ].join("\n");

  // Phương án 3: Tươi mới & Truyền cảm hứng
  const draft3 = [
    `ĐÓN TUỔI MỚI THẬT RỰC RỠ CÙNG ${personNounUpper} ${houseUpper}!!!`,
    `Cả nhà SGUET ơi, hôm nay chính là ngày đặc biệt của ${pronoun} ${tagSegment} – ${genDeptLabel} đó!`,
    `${ideaSentenceV3} Nhân dịp sinh nhật, mong ${pronoun} luôn giữ vững nguồn năng lượng tuyệt vời ấy trong mọi hành trình sắp tới!`,
    wish3,
    `HAPPY BIRTHDAY ${pronounUpper} ${fullNameUpper}!`,
  ].join("\n");

  return [
    {
      id: `${taskId}-d1`,
      taskId,
      variantIndex: 1,
      label: "Phương án 1 · Chuẩn mẫu SGUET",
      tone,
      content: draft1,
      createdAt: nowStr,
    },
    {
      id: `${taskId}-d2`,
      taskId,
      variantIndex: 2,
      label: "Phương án 2 · Tri ân & Kỷ niệm",
      tone,
      content: draft2,
      createdAt: nowStr,
    },
    {
      id: `${taskId}-d3`,
      taskId,
      variantIndex: 3,
      label: "Phương án 3 · Năng lượng tích cực",
      tone,
      content: draft3,
      createdAt: nowStr,
    },
  ];
}
