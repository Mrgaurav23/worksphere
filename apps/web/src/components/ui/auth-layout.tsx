
import type { ReactNode } from "react";
import Link from "next/link";
import {
  Check,
  Users,
  ChartNoAxesColumnIncreasing,
} from "lucide-react";

interface AuthLayoutProps {
  children: ReactNode;
  subtitle?: string;
}

const features = [
  { icon: Check, label: "Project Management" },
  { icon: Users, label: "Team Collaboration" },
  {
    icon: ChartNoAxesColumnIncreasing,
    label: "Progress Tracking",
  },
];

export default function AuthLayout({
  children,
}: AuthLayoutProps) {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#050D19] text-[#F8FAFC] lg:h-screen lg:overflow-hidden">
      {/* Background glow */}
      <div className="pointer-events-none absolute -left-40 bottom-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-blue-600/10 blur-[120px]" />

      <div className="relative mx-auto grid min-h-screen w-full max-w-[1440px] grid-cols-1 lg:h-full lg:min-h-0 lg:grid-cols-2">

        {/* LEFT SECTION */}
        <section className="flex flex-col justify-center px-6 py-7 sm:px-12 lg:min-h-0 lg:overflow-hidden lg:px-14 lg:py-5">

          {/* Brand */}
          <Link
            href="/"
            className="mb-5 inline-flex w-fit items-center gap-2"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#0D8BFF] to-[#16C7E8] text-xl font-bold">
              W
            </span>

            <span className="text-xl font-bold">
              WorkSphere
            </span>
          </Link>

          {/* Hero */}
          <div className="max-w-lg">
            <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Manage Projects,
              <br />
              Teams & Work
              <br />
              in One Place
            </h1>

            <p className="mt-3 max-w-md text-sm leading-6 text-[#94A3B8]">
              A modern workspace for teams to plan,
              track and deliver projects efficiently.
            </p>
          </div>

          {/* Laptop Illustration */}
          <div className="relative mx-auto my-6 w-full max-w-[430px]">

            <div className="absolute inset-0 rounded-full bg-cyan-400/10 blur-3xl" />

            {/* Laptop Screen */}
            <div className="relative mx-auto w-[88%] rounded-t-xl border-[3px] border-[#263E59] bg-[#0C1929] p-2 shadow-[0_0_35px_rgba(22,199,232,0.15)] sm:p-3">

              {/* Screen top bar */}
              <div className="mb-3 flex items-center justify-between rounded-md bg-[#14263B] px-3 py-2">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
                  <span className="text-[10px] font-semibold">
                    WorkSphere
                  </span>
                </div>

                <div className="h-1.5 w-12 rounded-full bg-[#52667F]" />
              </div>

              {/* Dashboard */}
              <div className="grid grid-cols-[65px_1fr] gap-2">

                {/* Sidebar */}
                <div className="space-y-3 rounded-md bg-[#13243A] p-2">
                  {[1, 2, 3, 4, 5].map((item) => (
                    <div key={item} className="flex items-center gap-1.5">
                      <div className="h-2.5 w-2.5 rounded-sm bg-[#0D8BFF]/80" />
                      <div className="h-1 flex-1 rounded-full bg-[#52667F]" />
                    </div>
                  ))}
                </div>

                {/* Dashboard content */}
                <div className="space-y-2">

                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3].map((item) => (
                      <div
                        key={item}
                        className="rounded-md bg-[#14263B] p-2"
                      >
                        <div className="h-1 w-6 rounded bg-[#64748B]" />
                        <div className="mt-2 h-2 w-8 rounded bg-cyan-400/80" />
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2 rounded-md bg-[#14263B] p-2">
                      <div className="mb-2 h-1 w-16 rounded bg-[#64748B]" />

                      <div className="flex h-12 items-end justify-around gap-1">
                        {[35, 65, 45, 85, 60, 100, 75].map((height, i) => (
                          <div
                            key={i}
                            style={{ height: `${height}%` }}
                            className="w-full rounded-t-sm bg-gradient-to-t from-[#0057D9] to-[#16C7E8]"
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-center rounded-md bg-[#14263B]">
                      <div className="h-12 w-12 rounded-full border-[6px] border-cyan-400 border-r-[#334155] border-b-[#334155]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Laptop Base */}
            <div className="relative mx-auto h-2 w-full rounded-b-xl bg-gradient-to-b from-[#64748B] to-[#26364B] shadow-lg">
              <div className="mx-auto h-1 w-20 rounded-b-lg bg-[#94A3B8]" />
            </div>

            <div className="mx-auto h-1 w-[20%] rounded-b-full bg-[#334155]" />
          </div>

          {/* Features */}
          <div className="flex flex-wrap gap-x-6 gap-y-3 lg:gap-x-5">
            {features.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/20 bg-cyan-400/10 text-cyan-400">
                  <Icon size={16} />
                </div>

                <span className="text-xs font-medium text-[#CBD5E1]">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* RIGHT SECTION */}
        <section className="flex items-center justify-center px-5 py-7 sm:px-10 lg:min-h-0 lg:overflow-y-auto lg:px-12 lg:py-5">
          <div className="w-full max-w-[430px] rounded-2xl border border-[#26364B] bg-[#0B1727]/95 p-6 shadow-2xl shadow-black/30 sm:p-8">

            {/* Brand */}
            <div className="mb-6 text-center">
              <Link
                href="/"
                className="inline-flex items-center gap-2"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#0D8BFF] to-[#16C7E8] text-lg font-bold">
                  W
                </span>

                <span className="text-lg font-bold">
                  WorkSphere
                </span>
              </Link>
            </div>

            {children}
          </div>
        </section>
      </div>
    </main>
  );
}
