import { Activity, BarChart3, Info, Map, MapPinned, ShieldAlert } from "lucide-react";

const navItems = [
  { label: "Overview", icon: Activity },
  { label: "Map", icon: Map },
  { label: "Trends", icon: BarChart3 },
  { label: "Areas", icon: MapPinned },
  { label: "About", icon: Info },
];

export function Sidebar() {
  return (
    <aside className="hidden border-r border-white/10 bg-slate-950/80 px-3 py-5 backdrop-blur-xl md:flex md:w-20 md:flex-col md:items-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-300/30 bg-emerald-400/15 shadow-[0_0_30px_rgba(16,185,129,0.18)]">
        <ShieldAlert className="h-5 w-5 text-emerald-300" aria-hidden="true" />
      </div>

      <nav className="mt-8 flex flex-1 flex-col items-center gap-3">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = index === 0;

          return (
            <a
              key={item.label}
              href={`#${item.label.toLowerCase()}`}
              className={`group flex h-11 w-11 items-center justify-center rounded-2xl border transition ${
                isActive
                  ? "border-emerald-300/40 bg-emerald-400/15 text-emerald-200"
                  : "border-transparent text-slate-500 hover:border-white/10 hover:bg-white/10 hover:text-slate-100"
              }`}
              title={item.label}
              aria-label={item.label}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </a>
          );
        })}
      </nav>
    </aside>
  );
}
