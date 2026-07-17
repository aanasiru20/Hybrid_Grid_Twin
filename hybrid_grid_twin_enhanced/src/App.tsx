import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  ChartBar,
  Gauge,
  Cube,
  Lightning,
  WifiHigh,
  WarningCircle,
  Globe,
  CaretDown,
  CheckCircle,
  Users,
  Sun,
  Moon,
} from "@phosphor-icons/react";
import MvpScopeTable from "@/components/MvpScopeTable";
import DigitalTwinSimulator from "@/components/DigitalTwinSimulator";
import TechStackSpec from "@/components/TechStackSpec";

type Tab = "scope" | "twin" | "stack";
type Theme = "light" | "dark";

const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "scope", label: "MVP Scope", icon: ChartBar },
  { id: "twin", label: "Digital Twin", icon: Gauge },
  { id: "stack", label: "Tech Stack", icon: Cube },
];

const heroStats = [
  { label: "Diesel Reduction", value: "20%", sub: "30-day target", icon: Lightning, color: "text-emerald-500 dark:text-emerald-400" },
  { label: "Clinic Deployments", value: "3", sub: "Phase 1 sites", icon: Users, color: "text-blue-600 dark:text-blue-400" },
  { label: "CAPEX per Site", value: "₦115k", sub: "~$75 edge hardware", icon: Cube, color: "text-amber-500 dark:text-amber-400" },
  { label: "Sync Protocol", value: "2G", sub: "Offline-first", icon: WifiHigh, color: "text-purple-600 dark:text-purple-400" },
];

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "dark";
  const stored = window.localStorage.getItem("amani-theme") as Theme | null;
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function App() {
  const [activeTab, setActiveTab] = useState<Tab>("twin");
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
    window.localStorage.setItem("amani-theme", theme);
  }, [theme]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 transition-colors duration-300 dark:bg-[#0a0e17] dark:text-white">
      <div className="fixed inset-0 pointer-events-none opacity-[0.035] dark:opacity-[0.04]">
        <div className="h-full w-full bg-[linear-gradient(rgba(16,185,129,0.22)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.22)_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>

      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-lg transition-colors dark:border-slate-800/60 dark:bg-[#0a0e17]/90">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex h-14 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 shadow-sm dark:bg-emerald-500/15">
                <Lightning size={16} className="text-emerald-500 dark:text-emerald-400" weight="fill" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-sm font-semibold tracking-tight text-slate-950 dark:text-white">AmaniTwin</h1>
                <p className="-mt-0.5 text-[10px] text-slate-500 dark:text-slate-500">Digital Twin for Africa Energy</p>
              </div>
            </div>

            <nav className="hidden items-center gap-1 md:flex">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => { setActiveTab(tab.id); setShowMobileMenu(false); }}
                    className={cn(
                      "relative flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-colors",
                      isActive
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200"
                    )}
                  >
                    <Icon size={14} weight={isActive ? "fill" : "regular"} />
                    {tab.label}
                    {isActive && <motion.div layoutId="activeTab" className="absolute inset-0 rounded-lg border border-emerald-500/30" transition={{ type: "spring", stiffness: 400, damping: 30 }} />}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-50 px-2 py-1 text-[10px] text-emerald-700 sm:inline-flex dark:bg-emerald-500/10 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500 dark:bg-emerald-400" />MVP v0.1
              </span>

              <div className="flex items-center rounded-full border border-slate-200 bg-slate-100 p-1 shadow-sm dark:border-slate-700/70 dark:bg-slate-900/70" role="group" aria-label="Theme selector">
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  aria-label="Use light theme"
                  aria-pressed={theme === "light"}
                  className={cn("flex h-7 w-8 items-center justify-center rounded-full transition-all", theme === "light" ? "bg-white text-amber-500 shadow-sm" : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200")}
                >
                  <Sun size={15} weight={theme === "light" ? "fill" : "regular"} />
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  aria-label="Use dark theme"
                  aria-pressed={theme === "dark"}
                  className={cn("flex h-7 w-8 items-center justify-center rounded-full transition-all", theme === "dark" ? "bg-slate-700 text-cyan-300 shadow-sm" : "text-slate-400 hover:text-slate-700")}
                >
                  <Moon size={15} weight={theme === "dark" ? "fill" : "regular"} />
                </button>
              </div>

              <button onClick={() => setShowMobileMenu(!showMobileMenu)} className="rounded-lg p-2 transition-colors hover:bg-slate-100 md:hidden dark:hover:bg-slate-800/50">
                <CaretDown size={14} className={cn("text-slate-500 transition-transform dark:text-slate-400", showMobileMenu && "rotate-180")} />
              </button>
            </div>
          </div>

          <AnimatePresence>
            {showMobileMenu && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.15 }} className="overflow-hidden border-t border-slate-200 md:hidden dark:border-slate-800/50">
                <div className="space-y-1 py-2">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button key={tab.id} onClick={() => { setActiveTab(tab.id); setShowMobileMenu(false); }} className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors", isActive ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400" : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200")}> 
                        <Icon size={16} weight={isActive ? "fill" : "regular"} />{tab.label}{isActive && <CheckCircle size={12} className="ml-auto text-emerald-500 dark:text-emerald-400" />}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      <main className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {heroStats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={i} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition-colors dark:border-slate-700/50 dark:bg-slate-800/20 dark:shadow-none">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-slate-700/70 dark:bg-slate-900/40"><Icon size={16} className={stat.color} weight="fill" /></div>
                <div><span className="font-mono text-lg font-bold tracking-tight text-slate-950 dark:text-white">{stat.value}</span><p className="-mt-0.5 text-[10px] text-slate-500">{stat.sub}</p></div>
              </div>
            );
          })}
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.2 }}>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors dark:border-slate-700/50 dark:bg-slate-800/30 dark:shadow-none">
              {activeTab === "scope" && <MvpScopeTable />}
              {activeTab === "twin" && <DigitalTwinSimulator />}
              {activeTab === "stack" && <TechStackSpec />}
            </div>
          </motion.div>
        </AnimatePresence>

        <footer className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-4 text-[10px] text-slate-500 sm:flex-row dark:border-slate-800/50 dark:text-slate-600">
          <div className="flex items-center gap-2"><Lightning size={10} className="text-emerald-500/70" weight="fill" /><span>AmaniTwin &mdash; Digital Twin for Africa Energy Infrastructure</span></div>
          <div className="flex items-center gap-3"><span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500/70" />Offline-ready</span><span className="flex items-center gap-1"><Globe size={10} />Open-source</span><span className="flex items-center gap-1"><WarningCircle size={10} />v0.1 MVP</span></div>
        </footer>
      </main>
    </div>
  );
}

export default App;
