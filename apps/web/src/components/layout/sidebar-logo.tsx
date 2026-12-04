import Link from "next/link";
import { Orbit } from "lucide-react";

interface SidebarLogoProps {
  collapsed?: boolean;
}

export default function SidebarLogo({
  collapsed = false,
}: SidebarLogoProps) {
  return (
    <Link
      href="/dashboard"
      aria-label="WorkSphere Dashboard"
      className="flex h-12 items-center gap-3 px-2"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0D8BFF] text-white shadow-lg shadow-[#0D8BFF]/20">
        <Orbit size={22} strokeWidth={2} />
      </div>

      {!collapsed && (
        <span className="text-lg font-bold tracking-tight text-[#F8FAFC]">
          Work<span className="text-[#0D8BFF]">Sphere</span>
        </span>
      )}
    </Link>
  );
}
