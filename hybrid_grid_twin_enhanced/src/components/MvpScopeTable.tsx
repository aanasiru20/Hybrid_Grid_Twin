import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  CheckCircle,
  Question,
  Info,
  ArrowRight,
  CaretDown,
  FirstAid,
  Buildings,
  Lightning,
  WarningOctagon,
  Cpu,
  ChartBar,
  Shield,
} from "@phosphor-icons/react";

interface ScopeRow {
  dimension: string;
  question: string;
  reality: string;
  solution: string;
  metric: string;
  status: "included" | "excluded" | "assumption" | "risk";
}

const rows: ScopeRow[] = [
  {
    dimension: "Primary Problem",
    question: "What core operational challenge does the MVP address?",
    reality:
      "Grid volatility (4-8 hrs/day), high diesel overhead (₦1,400/L), battery degradation from manual cycling.",
    solution:
      "Low-bandwidth sync protocol + heuristic dispatch engine that optimizes diesel run hours and protects battery SoC.",
    metric: "20% diesel reduction in 30 days",
    status: "included",
  },
  {
    dimension: "First Target User",
    question: "Who is the primary operator interacting with the system?",
    reality:
      "Mini-grid operators & rural health clinic staff with basic mobile literacy, often managing multiple duties.",
    solution:
      "Simplified local dashboard with icon-driven alerts, manual log inputs via SMS-grade forms, Swahili/Hausa language fallback.",
    metric: "95% operator adoption rate",
    status: "included",
  },
  {
    dimension: "Target Site Type",
    question: "Which site configuration is the MVP designed for?",
    reality:
      "Solar-diesel-battery hybrid primary health clinics in rural/peri-urban Nigeria (5-20 kW peak load).",
    solution:
      "Reference architecture: 10 kW solar PV + 20 kWh LiFePO4 battery + 15 kVA diesel gen + ESP32 edge logger.",
    metric: "3 clinics deployed in 30 days",
    status: "included",
  },
  {
    dimension: "Operational Decision",
    question: "What specific decision does the twin optimize?",
    reality:
      "Manual diesel gen start/stop scheduling leads to 40% waste. Battery SoC drops below 20% in 60% of cycles.",
    solution:
      "Heuristic dispatch engine: auto-gen start at 30% SoC, gen stop at 80% SoC, grid-priority when available.",
    metric: "15% battery life extension per cycle",
    status: "included",
  },
  {
    dimension: "Included in MVP",
    question: "What capabilities ship in v0.1?",
    reality:
      "Offline sites with 2G packet loss (40-60% reliability). No cloud-reliable connectivity assumed.",
    solution:
      "Low-bandwidth sync protocol, heuristic dispatch engine, interactive local dashboard, SQLite edge storage.",
    metric: "8 functional modules delivered",
    status: "included",
  },
  {
    dimension: "Excluded from MVP",
    question: "What is deliberately deferred to v0.2+?",
    reality:
      "Real-time automated control requires <200ms latency. Advanced SCADA needs certified electricians.",
    solution:
      "Deferred: real-time automated gen control, industrial SCADA integration, predictive ML models, multi-tenant billing.",
    metric: "4 scope items deferred",
    status: "excluded",
  },
  {
    dimension: "Assumptions to Validate",
    question: "What hypotheses must hold for the MVP to succeed?",
    reality:
      "Clinic operators can log manual fuel readings. 2G packet reliability >30%. Local repair within 48 hrs.",
    solution:
      "Manual log inputs by operators, 2G packet store-and-forward, local maintenance via ESP32 swap program.",
    metric: "3 key assumptions validated",
    status: "assumption",
  },
  {
    dimension: "Technical & Operational Risks",
    question: "What could derail deployment?",
    reality:
      "Sensor theft (12% annual rate in rural Nigeria), diesel price spikes (>₦1,600/L), battery overheating >45°C.",
    solution:
      "Tamper-proof enclosures, price threshold alerts, battery temperature cutoff at 50°C, CRC-32 data integrity checks.",
    metric: "3 risk mitigations active",
    status: "risk",
  },
];

const statusConfig = {
  included: {
    label: "Included",
    icon: CheckCircle,
    color: "text-emerald-400",
    border: "border-emerald-500/30",
    bg: "bg-emerald-500/10",
  },
  excluded: {
    label: "Deferred",
    icon: WarningOctagon,
    color: "text-slate-500 dark:text-slate-500",
    border: "border-slate-600/20",
    bg: "bg-slate-500/5",
  },
  assumption: {
    label: "Assumption",
    icon: Question,
    color: "text-amber-400",
    border: "border-amber-500/30",
    bg: "bg-amber-500/10",
  },
  risk: {
    label: "Risk",
    icon: Shield,
    color: "text-red-400",
    border: "border-red-500/30",
    bg: "bg-red-500/10",
  },
};

const dimensionIcons: Record<string, React.ElementType> = {
  "Primary Problem": Lightning,
  "First Target User": FirstAid,
  "Target Site Type": Buildings,
  "Operational Decision": Cpu,
  "Included in MVP": CheckCircle,
  "Excluded from MVP": WarningOctagon,
  "Assumptions to Validate": Question,
  "Technical & Operational Risks": Shield,
};

export default function MvpScopeTable() {
  const [expandedRow, setExpandedRow] = useState<number | null>(null);

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
          <ChartBar size={20} className="text-emerald-400" weight="bold" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-950 dark:text-white tracking-tight">
            MVP Scope Matrix
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            8 dimensions &middot; Nigeria operating reality &middot; 30-day validation
          </p>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700/50">
              <th className="text-left text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider py-3 px-3 w-[140px]">
                Dimension
              </th>
              <th className="text-left text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider py-3 px-3 w-[200px]">
                Core Question
              </th>
              <th className="text-left text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider py-3 px-3">
                Nigeria Operational Reality
              </th>
              <th className="text-left text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider py-3 px-3">
                MVP Technical Solution
              </th>
              <th className="text-left text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider py-3 px-3 w-[160px]">
                30-Day Metric
              </th>
              <th className="text-center text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider py-3 px-3 w-[90px]">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const stat = statusConfig[row.status];
              const DimIcon = dimensionIcons[row.dimension] || Info;
              return (
                <motion.tr
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.3 }}
                  className={cn(
                    "border-b border-slate-200 dark:border-slate-800/50 transition-colors",
                    "hover:bg-white dark:bg-slate-800/30 cursor-pointer group"
                  )}
                  onClick={() =>
                    setExpandedRow(expandedRow === i ? null : i)
                  }
                >
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <DimIcon
                        size={14}
                        className="text-slate-500 dark:text-slate-500 group-hover:text-emerald-400 transition-colors"
                      />
                      <span className="text-sm text-slate-700 dark:text-slate-300 group-hover:text-slate-950 dark:text-white transition-colors font-medium">
                        {row.dimension}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {row.question}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {row.reality}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {row.solution}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                      <ArrowRight size={10} weight="bold" />
                      {row.metric}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex justify-center">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border",
                          stat.color,
                          stat.border,
                          stat.bg
                        )}
                      >
                        <stat.icon size={10} weight="fill" />
                        {stat.label}
                      </span>
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden space-y-3">
        {rows.map((row, i) => {
          const stat = statusConfig[row.status];
          const DimIcon = dimensionIcons[row.dimension] || Info;
          const isExpanded = expandedRow === i;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.3 }}
              className={cn(
                "rounded-lg border border-slate-200 dark:border-slate-700/50 bg-slate-800/40 overflow-hidden",
                "transition-colors hover:border-slate-600/50"
              )}
            >
              <button
                onClick={() => setExpandedRow(isExpanded ? null : i)}
                className="w-full flex items-center justify-between p-3 text-left"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <DimIcon
                    size={14}
                    className="text-slate-500 dark:text-slate-500 shrink-0"
                  />
                  <span className="text-sm text-slate-200 font-medium truncate">
                    {row.dimension}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium border",
                      stat.color,
                      stat.border,
                      stat.bg
                    )}
                  >
                    <stat.icon size={8} weight="fill" />
                    {stat.label}
                  </span>
                  <CaretDown
                    size={12}
                    className={cn(
                      "text-slate-500 dark:text-slate-500 transition-transform",
                      isExpanded && "rotate-180"
                    )}
                  />
                </div>
              </button>
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-3 pb-3 space-y-2 border-t border-slate-200 dark:border-slate-700/30 pt-2">
                      <div className="text-[11px] text-slate-600 dark:text-slate-400">
                        <span className="text-slate-500 dark:text-slate-500 font-medium">
                          Question:{" "}
                        </span>
                        {row.question}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400">
                        <span className="text-slate-500 dark:text-slate-500 font-medium">
                          Reality:{" "}
                        </span>
                        {row.reality}
                      </div>
                      <div className="text-[11px] text-slate-700 dark:text-slate-300">
                        <span className="text-slate-500 dark:text-slate-500 font-medium">
                          Solution:{" "}
                        </span>
                        {row.solution}
                      </div>
                      <div className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                        <ArrowRight size={10} weight="bold" />
                        {row.metric}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}