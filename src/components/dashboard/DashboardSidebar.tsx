import { Link } from "@tanstack/react-router";
import { Calendar, FileText, Image, LayoutDashboard, Pen, Settings } from "lucide-react";

import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";

type SidebarItem = {
  label: string;
  icon: React.ReactNode;
  href: string;
  badge?: string;
};

const items: SidebarItem[] = [
  { label: "Overview", icon: <LayoutDashboard className="h-4 w-4" />, href: "/dashboard" },
  { label: "Calendar", icon: <Calendar className="h-4 w-4" />, href: "/dashboard/calendar" },
  { label: "Blogs", icon: <FileText className="h-4 w-4" />, href: "/dashboard/blogs" },
  { label: "Drafts", icon: <Pen className="h-4 w-4" />, href: "/dashboard/drafts" },
  { label: "Images", icon: <Image className="h-4 w-4" />, href: "/dashboard/images" },
  { label: "Settings", icon: <Settings className="h-4 w-4" />, href: "/dashboard/settings" },
];

export function DashboardSidebar() {
  return (
    <Card className="h-full w-full max-w-xs border shadow-sm">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div>
          <p className="text-xs font-medium text-slate-500">blogo</p>
          <p className="text-sm font-semibold text-slate-900">Dashboard</p>
        </div>
        <Button size="sm" variant="outline" asChild>
          <Link to="/dashboard/generate">New Blog</Link>
        </Button>
      </div>
      <nav className="space-y-1 p-2">
        {items.map((item) => (
          <Link
            key={item.label}
            to={item.href}
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            {item.icon}
            <span className="flex-1">{item.label}</span>
            {item.badge && (
              <span className="text-xs text-slate-500">{item.badge}</span>
            )}
          </Link>
        ))}
      </nav>
    </Card>
  );
}
