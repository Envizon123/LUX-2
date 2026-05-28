import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useClinic } from "@/store/clinicStore";
import {
  LayoutDashboard, Users, ShieldCheck, Receipt, ClipboardList, Send, Settings, Eye, LogOut
} from "lucide-react";
import { Button } from "@/shared/components/custom";
import i18n from "@/i18n/i18n";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, logout, language: selectedLanguage, setLanguage } = useClinic();
  const loc = useLocation();
  const { t } = useTranslation();

  const language = selectedLanguage ?? (i18n.language as "en" | "fr" | "de");

  const navItems = [
    { to: "/", labelKey: "nav_dashboard", icon: LayoutDashboard },
    { to: "/claims", labelKey: "nav_claims", icon: ShieldCheck },
    { to: "/logs", labelKey: "nav_audit_logs", icon: ClipboardList },
    { to: "/prescriptions", labelKey: "nav_prescriptions", icon: Eye },
    { to: "/admin/users", labelKey: "nav_users", icon: Users },
    { to: "/admin/doctors", labelKey: "nav_doctors", icon: ClipboardList },
    { to: "/admin/medicines", labelKey: "nav_medicines", icon: Receipt },
    { to: "/admin/compliance", labelKey: "nav_compliance_logs", icon: ShieldCheck },
    { to: "/admin/integrations", labelKey: "nav_cns_dsp", icon: Send },
    { to: "/admin/settings", labelKey: "nav_settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen flex w-full bg-background select-none">
      <aside className="w-64 border-r bg-sidebar flex flex-col shrink-0">
        <div className="px-5 py-5 border-b flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg flex items-center justify-center text-white font-bold bg-gradient-to-tr from-purple-600 to-indigo-600">L</div>
          <div>
            <div className="text-sm font-semibold tracking-tight">{t("app_title")}</div>
            <div className="text-[11px] text-muted-foreground">Admin Workspace</div>
          </div>
        </div>
        
        <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5">
          {navItems.map((n) => {
            const Icon = n.icon;
            const active = loc.pathname === n.to;
            return (
              <NavLink
                key={n.to}
                to={n.to}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold shadow-sm"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/60"
                }`}
              >
                <Icon className="h-4 w-4" />
                {t(n.labelKey)}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t">
          <div className="flex items-center gap-2.5 px-2 py-2">
            <div className="h-8 w-8 rounded-full bg-primary-soft text-primary flex items-center justify-center text-xs font-semibold">
              AD
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium truncate">{user?.name}</div>
              <div className="text-[10px] text-muted-foreground capitalize">Administrator</div>
            </div>
            <Button variant="ghost" size="sm" onClick={logout} className="text-xs h-7 px-2 hover:text-destructive transition-colors">
              {t("sign_out")}
            </Button>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0 overflow-x-hidden flex flex-col">
        <header className="h-14 border-b bg-card/50 backdrop-blur sticky top-0 z-10 px-6 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{t("clinic_os")}</div>
            <div className="text-sm font-medium -mt-0.5">Admin Console</div>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="pill bg-success/10 text-success"><span className="h-1.5 w-1.5 rounded-full bg-success" /> {t("system_online")}</span>
            <span>{t("locale_info")}</span>
            <select
              value={language}
              onChange={(e) => {
                const lang = e.target.value as "en" | "fr" | "de";
                setLanguage(lang);
                i18n.changeLanguage(lang);
              }}
              className="rounded-lg border border-input bg-background px-2 py-1 text-xs text-foreground outline-none transition-colors hover:border-primary focus:border-primary"
            >
              <option value="en">🇬🇧 English</option>
              <option value="fr">🇫🇷 Français</option>
              <option value="de">🇩🇪 Deutsch</option>
            </select>
          </div>
        </header>
        <div className="p-6 max-w-[1400px] w-full mx-auto flex-1">{children}</div>
      </main>
    </div>
  );
}
