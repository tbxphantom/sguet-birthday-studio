"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  CalendarClock,
  CheckCircle2,
  FileEdit,
  Frame as FrameIcon,
  Inbox,
  LayoutDashboard,
  Menu,
  Moon,
  RefreshCw,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Users,
  X,
  AlertTriangle,
} from "lucide-react";
import { useStudio } from "@/context/StudioContext";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  phaseBadge?: string;
  count?: number;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    theme,
    toggleTheme,
    currentUser,
    users,
    switchUserRole,
    tasks,
    notifications,
    markAllNotificationsRead,
    syncFromSheetMock,
    toasts,
  } = useStudio();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notiOpen, setNotiOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const actionableCount = tasks.filter(
    (t) => t.status === "CHỜ_Ý_TƯỞNG" || t.status === "ĐANG_SOẠN" || t.status === "CHỜ_DUYỆT"
  ).length;

  const unreadNotiCount = notifications.filter((n) => !n.read).length;

  const firstActiveTask =
    tasks.find((t) => t.status === "CHỜ_DUYỆT") ||
    tasks.find((t) => t.status === "ĐANG_SOẠN") ||
    tasks[0];

  const navItems: NavItem[] = [
    { href: "/", label: "Tổng quan Dashboard", icon: LayoutDashboard },
    { href: "/inbox", label: "Hộp thư tác vụ", icon: Inbox, count: actionableCount },
    {
      href: `/tasks/${firstActiveTask?.id || "task_an_s11"}`,
      label: "Xử lý tác vụ",
      icon: FileEdit,
    },
    { href: "/roadmap/frames", label: "Kho Frame & Chỉnh ảnh", icon: FrameIcon, phaseBadge: "GĐ 2" },
    { href: "/roadmap/schedule", label: "Lịch đăng Group 20:00", icon: CalendarClock, phaseBadge: "GĐ 4" },
    { href: "/roadmap/members", label: "Thành viên & Sheet", icon: Users, phaseBadge: "GĐ 3" },
    { href: "/roadmap/settings", label: "Cấu hình Hệ thống", icon: Settings, phaseBadge: "GĐ 3–4" },
  ];

  const handleSync = async () => {
    setSyncing(true);
    try {
      await syncFromSheetMock();
    } finally {
      setSyncing(false);
    }
  };

  const isActiveLink = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/tasks/")) return pathname.startsWith("/tasks/");
    return pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* =====================================================================
          SIDEBAR ĐIỀU HƯỚNG (DESKTOP CỐ ĐỊNH + DRAWER MOBILE)
          ===================================================================== */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 border-r flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static lg:z-auto ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{
          background: "var(--sidebar-bg)",
          borderColor: "var(--border)",
          backdropFilter: "blur(16px)",
        }}
      >
        {/* Thương hiệu SGUET Birthday Studio */}
        <div
          className="h-16 px-5 border-b flex items-center justify-between"
          style={{ borderColor: "var(--border)" }}
        >
          <Link href="/" className="flex items-center gap-3 min-w-0" onClick={() => setMobileMenuOpen(false)}>
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-lg shrink-0"
              style={{ background: "var(--primary-grad)" }}
            >
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold tracking-tight truncate">SGUET Studio</div>
              <div className="text-[11px] truncate" style={{ color: "var(--text-muted)" }}>
                Birthday Automation · GĐ 1
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg btn-surface"
            aria-label="Đóng menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Danh sách phân hệ */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Menu chính">
          <div
            className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider"
            style={{ color: "var(--text-muted)" }}
          >
            Quy trình Giai đoạn 1
          </div>
          {navItems.slice(0, 3).map((item) => {
            const Icon = item.icon;
            const active = isActiveLink(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  active ? "text-white shadow-md" : "hover:bg-white/5"
                }`}
                style={
                  active
                    ? { background: "var(--primary-grad)" }
                    : { color: "var(--text-secondary)" }
                }
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.count !== undefined && item.count > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                      active ? "bg-white/25 text-white" : "badge-primary"
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </Link>
            );
          })}

          <div
            className="px-3 pt-5 pb-1.5 text-[10px] font-bold uppercase tracking-wider"
            style={{ color: "var(--text-muted)" }}
          >
            Lộ trình các giai đoạn kế tiếp
          </div>
          {navItems.slice(3).map((item) => {
            const Icon = item.icon;
            const active = isActiveLink(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition ${
                  active ? "bg-white/10" : "hover:bg-white/5"
                }`}
                style={{ color: active ? "var(--text-primary)" : "var(--text-muted)" }}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.phaseBadge && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold badge-neutral">
                    {item.phaseBadge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Trạng thái múi giờ & Chế độ Publisher ở chân Sidebar */}
        <div className="p-3.5 border-t space-y-2.5" style={{ borderColor: "var(--border)" }}>
          <div
            className="p-3 rounded-xl border text-xs space-y-1.5"
            style={{ background: "var(--surface-2)", borderColor: "var(--border)" }}
          >
            <div className="flex items-center justify-between font-semibold">
              <span>Lịch xuất bản Group</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>
            <div style={{ color: "var(--text-muted)" }} className="text-[11px] leading-relaxed">
              Nhắc đăng <b className="tabular-nums">19:45</b> · Đăng chính thức{" "}
              <b className="tabular-nums">20:00</b> (Asia/Ho_Chi_Minh)
            </div>
          </div>
        </div>
      </aside>

      {/* Lớp phủ mờ khi mở menu trên điện thoại */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* =====================================================================
          KHUNG NỘI DUNG CHÍNH + STICKY GLASSMORPHISM TOPBAR
          ===================================================================== */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="glass-bar sticky top-0 z-20 h-16 border-b px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl btn-surface"
              aria-label="Mở menu điều hướng"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="hidden sm:flex items-center gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Gia Phả SGUET · Múi giờ Asia/Ho_Chi_Minh (GMT+7)</span>
            </div>
          </div>

          {/* Cụm công cụ: Đổi vai trò RBAC, Đồng bộ Sheet, Thông báo, Giao diện Sáng/Tối */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Bộ chuyển nhanh vai trò phân quyền để kiểm thử Giai đoạn 1 */}
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs" style={{ background: "var(--surface)", borderColor: "var(--border-strong)" }}>
              <Shield className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <select
                aria-label="Chọn vai trò kiểm thử phân quyền"
                value={currentUser.id}
                onChange={(e) => switchUserRole(e.target.value)}
                className="bg-transparent text-xs font-semibold focus:outline-none cursor-pointer"
                style={{ color: "var(--text-primary)" }}
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id} style={{ background: "#111832", color: "#F8FAFC" }}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleSync}
              disabled={syncing}
              className="btn-surface px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-sky-400 ${syncing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Đồng bộ Sheet</span>
            </button>

            {/* Trung tâm thông báo In-app */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotiOpen((o) => !o);
                  if (!notiOpen) markAllNotificationsRead();
                }}
                className="btn-surface p-2 relative"
                aria-label="Thông báo hệ thống"
              >
                <Bell className="w-4 h-4" />
                {unreadNotiCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadNotiCount}
                  </span>
                )}
              </button>

              {notiOpen && (
                <div
                  className="absolute right-0 mt-2 w-80 sm:w-96 studio-card p-4 z-50 space-y-3"
                  style={{ borderColor: "var(--border-strong)" }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider">Thông báo tự động</span>
                    <button
                      type="button"
                      onClick={() => setNotiOpen(false)}
                      className="text-xs hover:underline"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Đóng
                    </button>
                  </div>
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <Link
                        key={n.id}
                        href={n.taskId ? `/tasks/${n.taskId}` : "/inbox"}
                        onClick={() => setNotiOpen(false)}
                        className="block p-3 rounded-xl border transition hover:border-indigo-400/50"
                        style={{ background: "var(--surface-2)", borderColor: "var(--border)" }}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                          <span className="badge-pill badge-primary">{n.channel}</span>
                          <span className="tabular-nums" style={{ color: "var(--text-muted)" }}>
                            {n.createdAt}
                          </span>
                        </div>
                        <div className="text-xs font-bold mt-1.5">{n.title}</div>
                        <div className="text-[11px] mt-0.5 leading-relaxed" style={{ color: "var(--text-muted)" }}>
                          {n.message}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Nút chuyển đổi Dark / Light Mode */}
            <button
              type="button"
              onClick={toggleTheme}
              className="btn-surface p-2"
              title="Chuyển chế độ Sáng / Tối"
              aria-label="Chuyển chế độ Sáng / Tối"
            >
              {theme === "dark" ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>
          </div>
        </header>

        {/* Nội dung từng màn hình */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1280px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Hệ thống Toast nổi góc dưới */}
      <div className="fixed bottom-20 md:bottom-6 right-5 z-50 space-y-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto studio-card px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm font-semibold shadow-2xl"
            style={{ borderColor: "var(--border-strong)" }}
          >
            {t.type === "warning" ? (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
