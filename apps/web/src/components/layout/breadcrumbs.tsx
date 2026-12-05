import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export default function Breadcrumbs({
  items,
}: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-2 text-sm">
        <li>
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-[#94A3B8] transition-colors hover:text-[#0D8BFF]"
            aria-label="Dashboard"
          >
            <Home size={15} />
            <span>Dashboard</span>
          </Link>
        </li>

        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li
              key={`${item.label}-${index}`}
              className="flex items-center gap-2"
            >
              <ChevronRight
                size={15}
                className="text-[#64748B]"
              />

              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="text-[#94A3B8] transition-colors hover:text-[#0D8BFF]"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current="page"
                  className="font-medium text-[#F8FAFC]"
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
