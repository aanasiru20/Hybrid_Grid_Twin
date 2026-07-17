import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Cube,
  Database,
  Cpu,
  WifiSlash,
  WifiHigh,
  Globe,
  ArrowRight,
  CurrencyNgn,
  Plugs,
  Gauge,
  Lock,
  Clock,
  Bell,
} from "@phosphor-icons/react";

interface TechBlock {
  label: string;
  hardware: string;
  cost: string;
  description: string;
  icon: React.ElementType;
  color: string;
}

const techBlocks: TechBlock[] = [
  {
    label: "Edge Logger",
    hardware: "ESP32-S3 + Sensors",
    cost: "₦85,000 ($55)",
    description:
      "Reads PV voltage, battery current, gen run hours, and ambient temp. Buffers up to 10MB of telemetry data in flash storage with CRC-32 integrity checks.",
    icon: Cpu,
    color: "text-cyan-400 border-cyan-500/30 bg-cyan-500/10",
  },
  {
    label: "Local Database",
    hardware: "SQLite + PouchDB",
    cost: "₦0 (open-source)",
    description:
      "Offline-first structured storage. SQLite handles relational telemetry tables; PouchDB replicates to CouchDB on cloud sync. Zero licensing cost.",
    icon: Database,
    color: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  },
  {
    label: "Edge Processing",
    hardware: "Node-RED on RPi Zero 2W",
    cost: "₦120,000 ($78)",
    description:
      "Visual flow-based heuristic dispatch engine. Runs the SoC-threshold logic locally. Consumes <2W. No cloud dependency for core operations.",
    icon: Cube,
    color: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  },
  {
    label: "2G Sync Adaptor",
    hardware: "SIM800L + 2G Store-and-Forward",
    cost: "₦35,000 ($23)",
    description:
      "Batch compression protocol: aggregates 15-minute telemetry into hourly bundles. Transmits when 2G signal > -105dBm. Retry queue with exponential backoff.",
    icon: WifiSlash,
    color: "text-blue-400 border-blue-500/30 bg-blue-500/10",
  },
  {
    label: "Cloud Dashboard",
    hardware: "Supabase + Grafana",
    cost: "₦0 (free tier)",
    description:
      "Serverless cloud endpoints for fleet monitoring. Grafana dashboards for multi-site comparison. Supports <50 clinics on free tier.",
    icon: Globe,
    color: "text-purple-400 border-purple-500/30 bg-purple-500/10",
  },
  {
    label: "Local WiFi Portal",
    hardware: "RPi onboard AP + captive portal",
    cost: "₦0 (included)",
    description:
      "Fallback local web interface when 2G fails. Accessible via 'AmaniTwin' WiFi SSID. Shows last 24h telemetry, fuel logs, and battery health.",
    icon: WifiHigh,
    color: "text-indigo-400 border-indigo-500/30 bg-indigo-500/10",
  },
];

const openSourcePricing = [
  { item: "ESP32-S3 dev board", cost: "₦15,000", unit: "per node" },
  { item: "Raspberry Pi Zero 2W", cost: "₦45,000", unit: "per site" },
  { item: "SIM800L 2G module", cost: "₦12,000", unit: "per site" },
  { item: "Current/voltage sensors", cost: "₦25,000", unit: "per site" },
  { item: "Enclosure & wiring", cost: "₦18,000", unit: "per site" },
  { item: "Software stack (open-source)", cost: "₦0", unit: "perpetual" },
];

export default function TechStackSpec() {
  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
          <Cube size={20} className="text-emerald-400" weight="bold" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-950 dark:text-white tracking-tight">
            Open-Source Tech Stack
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Sub-$5,000 CAPEX &middot; Offline-first architecture &middot; ESP32 + RPi + 2G
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Architecture blocks */}
        <div className="lg:col-span-2 space-y-3">
          {techBlocks.map((block, i) => {
            const Icon = block.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08, duration: 0.3 }}
                className={cn(
                  "rounded-lg border p-4 flex items-start gap-4",
                  "bg-white dark:bg-slate-800/30 border-slate-200 dark:border-slate-700/50 hover:border-slate-600/50 transition-colors"
                )}
              >
                <div className={cn(
                  "p-2 rounded-lg border shrink-0",
                  block.color
                )}>
                  <Icon size={18} weight="bold" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4 className="text-sm font-medium text-slate-950 dark:text-white">
                      {block.label}
                    </h4>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded shrink-0">
                      {block.cost}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-500 mb-1.5 font-mono">
                    {block.hardware}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {block.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* CAPEX sidebar */}
        <div className="space-y-4">
          {/* Cost Breakdown */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/50 bg-white dark:bg-slate-800/30 p-4">
            <div className="flex items-center gap-2 mb-3">
              <CurrencyNgn size={14} className="text-emerald-400" />
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                CAPEX Breakdown
              </span>
            </div>
            <div className="space-y-1.5">
              {openSourcePricing.map((p, i) => (
                <div
                  key={i}
                  className="flex justify-between items-center py-1 text-[11px] border-b border-slate-700/20 last:border-0"
                >
                  <span className="text-slate-600 dark:text-slate-400">{p.item}</span>
                  <div className="text-right">
                    <span className="text-slate-700 dark:text-slate-300 font-mono block">
                      {p.cost}
                    </span>
                    <span className="text-[9px] text-slate-500 dark:text-slate-600">{p.unit}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-2 border-t border-slate-200 dark:border-slate-700/50 flex justify-between items-center">
              <span className="text-xs font-medium text-slate-950 dark:text-white">Total CAPEX</span>
              <span className="text-sm font-mono text-emerald-400 font-semibold">
                ₦115,000 <span className="text-[10px] text-slate-500 dark:text-slate-500">(~$75)</span>
              </span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-500 mt-2 leading-relaxed">
              * Excludes solar PV, battery, and diesel gen. Those are site CapEx (~$4,500) covered by the clinic's energy budget.
            </p>
          </div>

          {/* Key Features */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/50 bg-white dark:bg-slate-800/30 p-4">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider block mb-3">
              Architecture Pillars
            </span>
            <div className="space-y-2">
              {[
                { icon: Lock, label: "Tamper-proof enclosures", desc: "Anti-theft hardware mounting" },
                { icon: Clock, label: "Store-and-forward sync", desc: "2G batch compression protocol" },
                { icon: Bell, label: "Local alerting", desc: "SMS + buzzer for critical events" },
                { icon: Plugs, label: "Low-power design", desc: "Total edge draw < 5W" },
                { icon: Gauge, label: "Local dashboard", desc: "Captive portal fallback UI" },
              ].map((feat, i) => {
                const FeatIcon = feat.icon;
                return (
                  <div key={i} className="flex items-start gap-2">
                    <FeatIcon size={12} className="text-emerald-400 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-[11px] text-slate-700 dark:text-slate-300 font-medium">
                        {feat.label}
                      </span>
                      <p className="text-[10px] text-slate-500 dark:text-slate-500">{feat.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Data flow diagram */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/50 bg-white dark:bg-slate-800/30 p-4">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider block mb-3">
              Data Flow
            </span>
            <div className="flex items-center gap-1 text-[10px] font-mono text-slate-600 dark:text-slate-400">
              <span className="text-cyan-400">ESP32</span>
              <ArrowRight size={10} className="text-slate-500 dark:text-slate-600" />
              <span className="text-emerald-400">SQLite</span>
              <ArrowRight size={10} className="text-slate-500 dark:text-slate-600" />
              <span className="text-amber-400">2G Batch</span>
              <ArrowRight size={10} className="text-slate-500 dark:text-slate-600" />
              <span className="text-purple-400">Cloud</span>
            </div>
            <div className="mt-2 flex items-center gap-1 text-[10px] font-mono text-slate-500 dark:text-slate-500">
              <span className="text-indigo-400">WiFi AP</span>
              <ArrowRight size={10} className="text-slate-500 dark:text-slate-600" />
              <span className="text-slate-600 dark:text-slate-400">Local UI</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}