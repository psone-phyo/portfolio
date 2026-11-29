"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3, Briefcase, ExternalLink, FolderKanban, LayoutDashboard, LogOut,
  Mail, PenSquare, Sparkles, User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "@/app/login/actions";

const ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/profile", label: "Profile", icon: User },
  { href: "/dashboard/skills", label: "Skills", icon: Sparkles },
  { href: "/dashboard/experience", label: "Experience", icon: Briefcase },
  { href: "/dashboard/projects", label: "Projects", icon: FolderKanban },
  { href: "/dashboard/posts", label: "Blog posts", icon: PenSquare },
  { href: "/dashboard/messages", label: "Messages", icon: Mail },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
];

export function DashNav({ unread }: { unread: number }) {
  const pathname = usePathname();
  return (
    <aside className="border-b border-border bg-surface md:min-h-screen md:w-56 md:shrink-0 md:border-b-0 md:border-r">
      <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto p-3 md:flex-col md:overflow-visible">
        <p className="hidden px-3 pb-2 pt-1 font-mono text-xs text-accent md:block">$ dashboard</p>
        {ITEMS.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm text-muted transition-colors hover:bg-background hover:text-foreground",
                active && "bg-background text-foreground",
              )}
            >
              <Icon size={16} />
              {label}
              {href.endsWith("messages") && unread > 0 ? (
                <span className="ml-auto rounded-full bg-accent px-1.5 text-xs text-white">{unread}</span>
              ) : null}
            </Link>
          );
        })}
        <div className="flex gap-1 md:mt-4 md:flex-col md:border-t md:border-border md:pt-4">
          <Link href="/" target="_blank" className="flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm text-muted hover:bg-background hover:text-foreground">
            <ExternalLink size={16} /> View site
          </Link>
          <form action={signOut}>
            <button type="submit" className="flex w-full shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm text-muted hover:bg-background hover:text-foreground">
              <LogOut size={16} /> Sign out
            </button>
          </form>
        </div>
      </nav>
    </aside>
  );
}
