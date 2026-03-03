import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  LayoutDashboard, Users, CreditCard, LogIn, LogOut,
  Dumbbell, ChevronRight, ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "แดชบอร์ด" },
  { to: "/checkin", icon: LogIn, label: "เช็คอิน" },
  { to: "/my-membership", icon: CreditCard, label: "สมาชิกของฉัน" },
  { to: "/plans", icon: Dumbbell, label: "แพ็คเกจ" },
];

const adminNavItems = [
  { to: "/admin/members", icon: Users, label: "จัดการสมาชิก" },
  { to: "/admin/plans", icon: CreditCard, label: "จัดการแพ็คเกจ" },
];

export default function Sidebar() {
  const { user, isAdmin, signOut } = useAuth();
  const location = useLocation();

  return (
    <aside className="w-64 min-h-screen bg-sidebar flex flex-col border-r border-sidebar-border shrink-0">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
            <Dumbbell className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-display text-2xl font-bold text-foreground">IRONFIT</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wider px-3 mb-3">เมนูหลัก</p>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              cn("sidebar-nav-item", isActive && "nav-link-active text-primary")
            }
          >
            <Icon size={18} />
            <span>{label}</span>
            {location.pathname === to && <ChevronRight size={14} className="ml-auto text-primary" />}
          </NavLink>
        ))}

        {isAdmin && (
          <>
            <div className="pt-4">
              <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wider px-3 mb-3 flex items-center gap-1.5">
                <ShieldCheck size={12} />
                Admin
              </p>
            </div>
            {adminNavItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cn("sidebar-nav-item", isActive && "nav-link-active text-primary")
                }
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </>
        )}
      </nav>

      {/* User */}
      <div className="px-3 py-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 px-3 py-2 mb-2">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
            {user?.email?.[0]?.toUpperCase() ?? "U"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{user?.email}</p>
            <p className="text-xs text-muted-foreground">{isAdmin ? "Admin" : "สมาชิก"}</p>
          </div>
        </div>
        <button
          onClick={signOut}
          className="sidebar-nav-item w-full text-destructive hover:text-destructive hover:bg-destructive/10"
        >
          <LogOut size={18} />
          <span>ออกจากระบบ</span>
        </button>
      </div>
    </aside>
  );
}
