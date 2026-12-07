import Link from "next/link";
import {
  ArrowRight,
  FolderKanban,
  CheckCircle2,
  Users,
  Target,
  ChartNoAxesCombined,
  Layers3,
  CalendarDays,
  CircleCheck,
} from "lucide-react";

const stats = [
  { label: "Projects", value: "46", icon: FolderKanban },
  { label: "Tasks", value: "312", icon: CheckCircle2 },
  { label: "Team Members", value: "24", icon: Users },
  { label: "Overall Progress", value: "78%", icon: Target },
];

const projects = [
  { name: "Website Redesign", progress: 85, color: "bg-cyan-400" },
  { name: "Mobile Application", progress: 62, color: "bg-blue-400" },
  { name: "Marketing Campaign", progress: 45, color: "bg-violet-400" },
];

export default function HomePage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#030b18] text-white">
      {/* Background glow */}
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-cyan-500/10 blur-[130px]" />
      <div className="pointer-events-none absolute -right-20 top-40 h-[500px] w-[500px] rounded-full bg-blue-600/10 blur-[150px]" />

      <section className="relative mx-auto flex min-h-screen max-w-[1440px] flex-col justify-center px-6 py-16 sm:px-10 lg:px-16">
        <div className="grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">

          {/* Left content */}
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-300">
              <Layers3 size={16} />
              All-in-One Work Management Platform
            </div>

            <h1 className="max-w-2xl text-4xl font-bold leading-[1.15] tracking-tight sm:text-5xl xl:text-6xl">
              Plan, Manage and Deliver Projects with{" "}
              <span className="bg-gradient-to-r from-cyan-300 to-blue-500 bg-clip-text text-transparent">
                Your Team
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-400 sm:text-lg">
              WorkSphere is a modern, multi-tenant project management and
              workflow platform to organize projects, tasks, teams and
              collaborations — all in one place.
            </p>

            <Link
              href="/login"
              className="mt-9 inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-8 py-4 font-semibold text-white shadow-lg shadow-cyan-500/20 transition duration-300 hover:-translate-y-1 hover:shadow-cyan-400/30"
            >
              Get Started Free
              <ArrowRight size={19} />
            </Link>

            <div className="mt-9 flex flex-wrap gap-x-7 gap-y-4 text-sm text-slate-300">
              {[
                "Multi-Organization",
                "Team Collaboration",
                "Task & Milestone Tracking",
              ].map((feature) => (
                <div key={feature} className="flex items-center gap-2">
                  <CircleCheck size={17} className="text-cyan-400" />
                  {feature}
                </div>
              ))}
            </div>
          </div>

          {/* Right dashboard preview */}
          <div className="relative">
            <div className="absolute -inset-3 rounded-3xl bg-gradient-to-r from-cyan-500/30 to-blue-600/30 opacity-70 blur-xl" />

            <div className="relative rounded-2xl border border-cyan-400/50 bg-[#071629] p-4 shadow-[0_0_50px_rgba(0,190,255,0.12)] sm:p-6">

              {/* Dashboard header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600">
                    <Layers3 size={19} />
                  </div>
                  <span className="font-bold tracking-wide">WorkSphere</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span className="hidden sm:block">Dashboard Overview</span>
                  <div className="h-8 w-8 rounded-full border border-cyan-400/40 bg-cyan-400/10 flex items-center justify-center text-cyan-300">
                    GS
                  </div>
                </div>
              </div>

              <div className="py-6">
                <p className="text-xs text-cyan-400">WORKSPACE OVERVIEW</p>
                <h2 className="mt-2 text-2xl font-bold">Dashboard</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Overview of your projects, tasks and team progress.
                </p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                {stats.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-white/10 bg-[#0d2035] p-3"
                    >
                      <Icon size={20} className="text-cyan-400" />
                      <p className="mt-3 text-xl font-bold">{stat.value}</p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {stat.label}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Project progress */}
              <div className="mt-5 rounded-xl border border-white/10 bg-[#0d2035] p-4">
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="font-semibold">Project Progress</h3>
                  <ChartNoAxesCombined size={19} className="text-cyan-400" />
                </div>

                <div className="space-y-5">
                  {projects.map((project) => (
                    <div key={project.name}>
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="text-slate-300">{project.name}</span>
                        <span className="text-cyan-300">
                          {project.progress}%
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-700/60">
                        <div
                          className={`h-full rounded-full ${project.color}`}
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom dashboard details */}
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-[#0d2035] p-4">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <CalendarDays size={17} className="text-cyan-400" />
                    Upcoming Tasks
                  </div>
                  <p className="mt-3 text-2xl font-bold">18</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Tasks this week
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0d2035] p-4">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Users size={17} className="text-cyan-400" />
                    Team Activity
                  </div>
                  <p className="mt-3 text-2xl font-bold">24</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Active members
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom feature strip */}
        <div className="mt-20 border-t border-white/10 pt-8">
          <p className="mb-7 text-center text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
            Everything your team needs in one workspace
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6 text-sm text-slate-400">
            <span className="flex items-center gap-2">
              <FolderKanban size={18} className="text-cyan-400" />
              Project Management
            </span>
            <span className="flex items-center gap-2">
              <Users size={18} className="text-cyan-400" />
              Team Collaboration
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 size={18} className="text-cyan-400" />
              Task Tracking
            </span>
            <span className="flex items-center gap-2">
              <ChartNoAxesCombined size={18} className="text-cyan-400" />
              Progress Analytics
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}
