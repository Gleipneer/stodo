import { NavLink, useLocation } from "react-router-dom";
import {
  FolderOpen,
  ListChecks,
  FileText,
  ShieldCheck,
  Wrench,
  Settings,
} from "lucide-react";
import { useAppState } from "@/context/AppContext";

const navItems = [
  { to: "/projects", label: "Projects", icon: FolderOpen },
  { to: "/", label: "Plan", icon: ListChecks },
  { to: "/sources", label: "Sources", icon: FileText },
  { to: "/review", label: "Review", icon: ShieldCheck },
  { to: "/tools", label: "Tools", icon: Wrench },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function AppSidebar() {
  const location = useLocation();
  const { activeProject } = useAppState();

  return (
    <aside className="w-52 min-w-[208px] flex flex-col bg-sidebar border-r border-sidebar-border">
      {/* Logo */}
      <div className="h-12 flex items-center px-4 border-b border-sidebar-border">
        <span className="text-sm font-bold tracking-wider text-sidebar-accent-foreground">
          STODO
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-2 px-2 space-y-0.5">
        {navItems.map((item) => {
          const isActive =
            item.to === "/"
              ? location.pathname === "/"
              : location.pathname.startsWith(item.to);

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`flex items-center gap-2.5 px-3 py-1.5 rounded text-[13px] font-medium transition-colors duration-100
                ${
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                }`}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom project info */}
      <div className="px-3 py-3 border-t border-sidebar-border">
        <div className="text-[11px] text-sidebar-foreground/60 uppercase tracking-wider mb-1">Active project</div>
        <div className="text-[13px] text-sidebar-accent-foreground font-medium truncate">
          {activeProject.title}
        </div>
      </div>
    </aside>
  );
}
