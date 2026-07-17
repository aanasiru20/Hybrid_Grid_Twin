import { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Sun,
  Lightning,
  BatteryCharging,
  BatteryFull,
  BatteryWarning,
  BatteryVerticalHigh,
  GasPump,
  Plugs,
  CurrencyNgn,
  Gauge,
  WifiHigh,
  WifiSlash,
  ArrowUp,
  ArrowRight,
  Play,
  Pause,
  Power,
  Thermometer,
  Cloud,
  Sliders,
} from "@phosphor-icons/react";

// --- Simulation Engine ---

interface SimState {
  solarW: number;
  loadW: number;
  batterySoC: number;
  batteryTemp: number;
  dieselGenW: number;
  gridAvailable: boolean;
  gridW: number;
  hour: number;
  dieselCostNgn: number;
  fuelSavedL: number;
  moneySavedNgn: number;
  batteryLifeExtended: number;
  co2OffsetKg: number;
  unoptimizedFuelL: number;
  packetQueue: number;
  isConnected: boolean;
  elapseMultiplier: number;
  isRunning: boolean;
}

const SOLAR_KWP = 10;
const BATTERY_KWH = 20;
const LOAD_BASE_KW = 6;
const GEN_MAX_KW = 15;
const GRID_MAX_KW = 8;

function calcSolarW(hour: number, irradiance: number): number {
  const h = hour % 24;
  if (h < 6 || h > 18) return 0;
  const factor = Math.sin(((h - 6) / 12) * Math.PI);
  return Math.round(SOLAR_KWP * 1000 * factor * (irradiance / 5.5));
}

function calcLoadW(hour: number): number {
  const h = hour % 24;
  const base = LOAD_BASE_KW * 1000;
  const peak = h >= 8 && h <= 12 ? 1.3 : h >= 18 && h <= 22 ? 1.5 : 0.8;
  return Math.round(base * peak);
}

function calcUnoptimizedDiesel(hour: number, loadW: number, solarW: number): number {
  const deficit = Math.max(0, loadW - solarW);
  if (deficit > 0) return deficit / 1000 * 0.35;
  return 0;
}

function generateInitialState(): SimState {
  return {
    solarW: 0,
    loadW: 6000,
    batterySoC: 65,
    batteryTemp: 32,
    dieselGenW: 0,
    gridAvailable: false,
    gridW: 0,
    hour: 8,
    dieselCostNgn: 1400,
    fuelSavedL: 0,
    moneySavedNgn: 0,
    batteryLifeExtended: 0,
    co2OffsetKg: 0,
    unoptimizedFuelL: 0,
    packetQueue: 0,
    isConnected: true,
    elapseMultiplier: 1,
    isRunning: true,
  };
}

// --- Component ---

export default function DigitalTwinSimulator() {
  const [sim, setSim] = useState<SimState>(generateInitialState);
  const [gridAvail, setGridAvail] = useState(6);
  const [dieselPrice, setDieselPrice] = useState(1400);
  const [irradiance, setIrradiance] = useState(5.5);
  const [genThreshold, setGenThreshold] = useState(30);
  const [genStopSoC, setGenStopSoC] = useState(80);
  const lastTickRef = useRef(0);
  const totalFuelSaved = useRef(0);
  const totalUnoptimized = useRef(0);

  const tick = useCallback(
    (timestamp: number) => {
      if (!lastTickRef.current) lastTickRef.current = timestamp;
      const dt = Math.min((timestamp - lastTickRef.current) / 1000, 0.1);
      lastTickRef.current = timestamp;

      setSim((prev) => {
        if (!prev.isRunning) return prev;

        const speed = prev.elapseMultiplier * 10 * dt;
        const newHour = (prev.hour + speed * 0.1) % 24;

        const solarW = calcSolarW(newHour, irradiance);
        const loadW = calcLoadW(newHour);
        const gridOn = (newHour % 24) >= 6 && (newHour % 24) < (6 + gridAvail);
        const gridW = gridOn ? Math.min(GRID_MAX_KW * 1000, loadW - solarW) : 0;

        let batterySoC = prev.batterySoC;
        let dieselGenW = 0;
        let fuelConsumed = 0;

        const netLoad = Math.max(0, loadW - solarW - gridW);

        if (netLoad > 0) {
          const fromBattery = Math.min(netLoad, (BATTERY_KWH * 1000) * (batterySoC / 100));
          batterySoC = Math.max(0, batterySoC - (fromBattery / (BATTERY_KWH * 1000)) * 100 * speed * 0.3);

          const deficit = netLoad - fromBattery;
          if (deficit > 50 && batterySoC / Math.max(1, prev.batterySoC || 1) < genThreshold / 100) {
            dieselGenW = Math.min(deficit, GEN_MAX_KW * 1000);
            batterySoC = Math.min(genStopSoC, batterySoC + (dieselGenW * 0.15 * speed * 0.1) / (BATTERY_KWH * 1000) * 100);
            fuelConsumed = (dieselGenW / 1000) * 0.35 * speed * 0.1;
          }
        } else {
          const excess = Math.abs(netLoad);
          batterySoC = Math.min(100, batterySoC + (excess / (BATTERY_KWH * 1000)) * 100 * speed * 0.2);
        }

        const unoptimizedFuel = calcUnoptimizedDiesel(newHour, loadW, solarW) * speed * 0.1;
        totalUnoptimized.current += unoptimizedFuel;
        totalFuelSaved.current += Math.max(0, unoptimizedFuel - fuelConsumed);

        const moneySaved = Math.max(0, unoptimizedFuel - fuelConsumed) * prev.dieselCostNgn;
        const co2Offset = Math.max(0, unoptimizedFuel - fuelConsumed) * 2.68;
        const batteryLifeExt = Math.max(0, totalFuelSaved.current * 0.001);

        let packetQueue = prev.packetQueue;
        if (!prev.isConnected) {
          packetQueue += speed * 0.5;
        } else {
          packetQueue = Math.max(0, packetQueue - speed * 2);
        }

        const batteryTemp = 32 + (dieselGenW > 0 ? 5 : 0) + (1 - batterySoC / 100) * 3;

        return {
          ...prev,
          solarW: Math.round(solarW),
          loadW: Math.round(loadW),
          batterySoC: Math.round(batterySoC * 10) / 10,
          batteryTemp: Math.round(batteryTemp * 10) / 10,
          dieselGenW: Math.round(dieselGenW),
          gridAvailable: gridOn,
          gridW: gridOn ? Math.round(gridW) : 0,
          hour: newHour,
          fuelSavedL: Math.round(totalFuelSaved.current * 100) / 100,
          moneySavedNgn: Math.round(moneySaved),
          batteryLifeExtended: Math.round(batteryLifeExt * 10) / 10,
          co2OffsetKg: Math.round(co2Offset * 100) / 100,
          unoptimizedFuelL: Math.round(totalUnoptimized.current * 100) / 100,
          packetQueue: Math.round(packetQueue * 10) / 10,
          dieselCostNgn: dieselPrice,
        };
      });

      requestAnimationFrame(tick);
    },
    [gridAvail, dieselPrice, irradiance, genThreshold, genStopSoC]
  );

  useEffect(() => {
    lastTickRef.current = 0;
    requestAnimationFrame(tick);
    return () => { lastTickRef.current = 0; };
  }, [tick]);

  const resetSim = () => {
    totalFuelSaved.current = 0;
    totalUnoptimized.current = 0;
    setSim(generateInitialState());
  };

  const toggleConnection = () => {
    setSim((prev) => ({ ...prev, isConnected: !prev.isConnected }));
  };

  const toggleRun = () => {
    setSim((prev) => ({ ...prev, isRunning: !prev.isRunning }));
  };

  const formatHour = (h: number) => {
    const hr = Math.floor(h) % 24;
    const m = Math.floor((h % 1) * 60);
    return `${hr.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
  };

  return (
    <div className="w-full space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
            <Gauge size={20} className="text-emerald-400" weight="bold" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-950 dark:text-white tracking-tight">
              Microgrid Digital Twin
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Live power flow simulation &middot; {formatHour(sim.hour)} local time
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleRun}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700/50 hover:border-slate-600/50 hover:bg-slate-50 dark:bg-slate-800/50 transition-colors"
          >
            {sim.isRunning ? (
              <Pause size={14} className="text-slate-600 dark:text-slate-400" />
            ) : (
              <Play size={14} className="text-emerald-400" />
            )}
          </button>
          <button
            onClick={resetSim}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700/50 hover:border-slate-600/50 hover:bg-slate-50 dark:bg-slate-800/50 transition-colors"
          >
            <Power size={14} className="text-slate-600 dark:text-slate-400" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Power Flow Diagram */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-700/50 bg-white dark:bg-slate-800/30 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Lightning size={14} className="text-emerald-400" weight="fill" />
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              Power Flow
            </span>
          </div>

          {/* Flow Diagram */}
          <div className="relative flex items-center justify-between py-8">
            {/* Solar */}
            <div className="flex flex-col items-center gap-2 z-10">
              <span className="text-[10px] font-medium text-slate-600 dark:text-slate-400">Solar Generation (kW)</span>
              <div className="w-14 h-14 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
                <Sun size={24} className="text-amber-400" weight="fill" />
              </div>
              <span className="text-[10px] text-slate-500 dark:text-slate-500 font-mono">SOLAR</span>
              <span className="text-xs font-mono text-amber-400 font-semibold">
                {(sim.solarW / 1000).toFixed(1)} kW
              </span>
            </div>

            {/* Flow arrow */}
            <motion.div
              className="flex-1 h-0.5 mx-2 relative"
              animate={{ backgroundColor: sim.solarW > 0 ? "rgb(52, 211, 153)" : "rgb(51, 65, 85)" }}
            >
              <motion.div
                className="absolute -top-1 left-1/2"
                animate={sim.solarW > 0 ? { x: [0, 8, 0] } : {}}
                transition={{ repeat: Infinity, duration: 1.2 }}
              >
                <ArrowRight size={10} className="text-emerald-400" />
              </motion.div>
            </motion.div>

            {/* Battery */}
            <div className="flex flex-col items-center gap-2 z-10">
              <span className="text-[10px] font-medium text-slate-600 dark:text-slate-400">Storage Status (%)</span>
              <div className={cn(
                "w-14 h-14 rounded-xl flex items-center justify-center",
                sim.batterySoC > 50
                  ? "bg-emerald-500/10 border border-emerald-500/30"
                  : sim.batterySoC > 20
                    ? "bg-amber-500/10 border border-amber-500/30"
                    : "bg-red-500/10 border border-red-500/30"
              )}>
                {sim.batterySoC > 50 ? (
                  <BatteryFull size={24} className="text-emerald-400" weight="fill" />
                ) : sim.batterySoC > 20 ? (
                  <BatteryCharging size={24} className="text-amber-400" weight="fill" />
                ) : (
                  <BatteryWarning size={24} className="text-red-400" weight="fill" />
                )}
              </div>
              <span className="text-[10px] text-slate-500 dark:text-slate-500 font-mono">BATTERY</span>
              <span className="text-xs font-mono font-semibold"
                style={{ color: sim.batterySoC > 50 ? "#34d399" : sim.batterySoC > 20 ? "#fbbf24" : "#f87171" }}
              >
                {sim.batterySoC}%
              </span>
            </div>

            {/* Flow arrow */}
            <motion.div className="flex-1 h-0.5 mx-2 relative"
              animate={{ backgroundColor: sim.dieselGenW > 0 || sim.gridAvailable ? "rgb(52, 211, 153)" : "rgb(51, 65, 85)" }}
            >
              <motion.div
                className="absolute -top-1 left-1/2"
                animate={sim.dieselGenW > 0 || sim.gridAvailable ? { x: [0, 8, 0] } : {}}
                transition={{ repeat: Infinity, duration: 1.2 }}
              >
                <ArrowRight size={10} className="text-emerald-400" />
              </motion.div>
            </motion.div>

            {/* Load */}
            <div className="flex flex-col items-center gap-2 z-10">
              <span className="text-[10px] font-medium text-slate-600 dark:text-slate-400">System Demand (kW)</span>
              <div className="w-14 h-14 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
                <Lightning size={24} className="text-blue-400" weight="fill" />
              </div>
              <span className="text-[10px] text-slate-500 dark:text-slate-500 font-mono">LOAD</span>
              <span className="text-xs font-mono text-blue-400 font-semibold">
                {(sim.loadW / 1000).toFixed(1)} kW
              </span>
            </div>
          </div>

          {/* Supply mix */}
          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/30 p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Plugs size={12} className={sim.gridAvailable ? "text-emerald-400" : "text-red-400"} />
                <span className="text-[10px] text-slate-500 dark:text-slate-500">Grid</span>
              </div>
              <span className={cn(
                "text-sm font-mono font-semibold",
                sim.gridAvailable ? "text-emerald-400" : "text-red-400"
              )}>
                {sim.gridAvailable ? `${(sim.gridW / 1000).toFixed(1)} kW` : "OFFLINE"}
              </span>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/30 p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <GasPump size={12} className={sim.dieselGenW > 0 ? "text-amber-400" : "text-slate-500 dark:text-slate-600"} />
                <span className="text-[10px] text-slate-500 dark:text-slate-500">Diesel Gen</span>
              </div>
              <span className={cn(
                "text-sm font-mono font-semibold",
                sim.dieselGenW > 0 ? "text-amber-400" : "text-slate-500 dark:text-slate-500"
              )}>
                {sim.dieselGenW > 0 ? `${(sim.dieselGenW / 1000).toFixed(1)} kW` : "STANDBY"}
              </span>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/30 p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Thermometer size={12} className={sim.batteryTemp > 40 ? "text-red-400" : "text-emerald-400"} />
                <span className="text-[10px] text-slate-500 dark:text-slate-500">Battery Temp</span>
              </div>
              <span className={cn(
                "text-sm font-mono font-semibold",
                sim.batteryTemp > 40 ? "text-red-400" : "text-emerald-400"
              )}>
                {sim.batteryTemp}°C
              </span>
            </div>
          </div>
        </div>

        {/* Controls & Analytics */}
        <div className="space-y-4">
          {/* Controls */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/50 bg-white dark:bg-slate-800/30 p-4">
            <div className="flex items-center gap-2 mb-3">
              <Sliders size={14} className="text-slate-600 dark:text-slate-400" />
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                Operating Conditions
              </span>
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-600 dark:text-slate-400">Grid Availability</span>
                  <span className="text-slate-700 dark:text-slate-300 font-mono">{gridAvail} hrs/day</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={8}
                  step={1}
                  value={gridAvail}
                  onChange={(e) => setGridAvail(Number(e.target.value))}
                  className="w-full h-1.5 rounded-full appearance-none bg-slate-200 dark:bg-slate-700 accent-emerald-500 cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-600 dark:text-slate-400">Diesel Price</span>
                  <span className="text-slate-700 dark:text-slate-300 font-mono">₦{dieselPrice}/L</span>
                </div>
                <input
                  type="range"
                  min={1000}
                  max={2000}
                  step={50}
                  value={dieselPrice}
                  onChange={(e) => setDieselPrice(Number(e.target.value))}
                  className="w-full h-1.5 rounded-full appearance-none bg-slate-200 dark:bg-slate-700 accent-amber-500 cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-600 dark:text-slate-400">Solar Irradiance</span>
                  <span className="text-slate-700 dark:text-slate-300 font-mono">{irradiance} kWh/m²/day</span>
                </div>
                <input
                  type="range"
                  min={3.5}
                  max={7}
                  step={0.5}
                  value={irradiance}
                  onChange={(e) => setIrradiance(Number(e.target.value))}
                  className="w-full h-1.5 rounded-full appearance-none bg-slate-200 dark:bg-slate-700 accent-amber-500 cursor-pointer"
                />
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-500 block mb-0.5">Gen Start SoC</span>
                  <input
                    type="range"
                    min={15}
                    max={50}
                    step={5}
                    value={genThreshold}
                    onChange={(e) => setGenThreshold(Number(e.target.value))}
                    className="w-full h-1 rounded-full appearance-none bg-slate-200 dark:bg-slate-700 accent-emerald-500 cursor-pointer"
                  />
                  <span className="text-[10px] text-slate-600 dark:text-slate-400 font-mono">{genThreshold}%</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-500 block mb-0.5">Gen Stop SoC</span>
                  <input
                    type="range"
                    min={60}
                    max={95}
                    step={5}
                    value={genStopSoC}
                    onChange={(e) => setGenStopSoC(Number(e.target.value))}
                    className="w-full h-1 rounded-full appearance-none bg-slate-200 dark:bg-slate-700 accent-emerald-500 cursor-pointer"
                  />
                  <span className="text-[10px] text-slate-600 dark:text-slate-400 font-mono">{genStopSoC}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Impact Ledger */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/50 bg-white dark:bg-slate-800/30 p-4">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider block mb-3">
              Impact Ledger
            </span>
            <div className="space-y-2">
              <div className="flex justify-between items-center py-1.5 border-b border-slate-200 dark:border-slate-700/30">
                <span className="text-[11px] text-slate-600 dark:text-slate-400">Fuel Saved</span>
                <span className="text-xs font-mono text-emerald-400 font-semibold">
                  {sim.fuelSavedL.toFixed(1)} L
                </span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-200 dark:border-slate-700/30">
                <span className="text-[11px] text-slate-600 dark:text-slate-400">Money Saved</span>
                <span className="text-xs font-mono text-emerald-400 font-semibold">
                  ₦{(sim.moneySavedNgn / 1000).toFixed(1)}k
                </span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-200 dark:border-slate-700/30">
                <span className="text-[11px] text-slate-600 dark:text-slate-400">Battery Life Ext.</span>
                <span className="text-xs font-mono text-emerald-400 font-semibold">
                  +{sim.batteryLifeExtended.toFixed(1)} mo
                </span>
              </div>
              <div className="flex justify-between items-center py-1.5">
                <span className="text-[11px] text-slate-600 dark:text-slate-400">CO₂ Offset</span>
                <span className="text-xs font-mono text-emerald-400 font-semibold">
                  {sim.co2OffsetKg.toFixed(1)} kg
                </span>
              </div>
            </div>
          </div>

          {/* 2G Sync Status */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/50 bg-white dark:bg-slate-800/30 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                2G Sync Status
              </span>
              <button
                onClick={toggleConnection}
                className={cn(
                  "px-2 py-1 rounded text-[10px] font-medium border transition-colors",
                  sim.isConnected
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                    : "bg-red-500/10 border-red-500/30 text-red-400"
                )}
              >
                {sim.isConnected ? "Connected" : "Disconnected"}
              </button>
            </div>
            <div className="flex items-center gap-2 mb-2">
              {sim.isConnected ? (
                <WifiHigh size={14} className="text-emerald-400" weight="fill" />
              ) : (
                <WifiSlash size={14} className="text-red-400" weight="fill" />
              )}
              <span className="text-[11px] text-slate-600 dark:text-slate-400">
                {sim.isConnected ? "Link active" : "Offline - queueing"}
              </span>
              <span className="ml-auto text-xs font-mono text-slate-700 dark:text-slate-300">
                {sim.packetQueue.toFixed(0)} pkts
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-emerald-500"
                animate={{
                  width: `${Math.min(100, (sim.packetQueue / 20) * 100)}%`,
                }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-500 mt-1">
              <span>Buffer</span>
              <span>{Math.min(100, Math.round((sim.packetQueue / 20) * 100))}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Metrics Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-lg border border-slate-200 dark:border-slate-700/30 bg-slate-800/20 p-3">
          <div className="flex items-center gap-1.5 mb-1">
            <ArrowUp size={10} className="text-emerald-400" />
            <span className="text-[10px] text-slate-500 dark:text-slate-500">Optimized vs Unoptimized</span>
          </div>
          <span className="text-sm font-mono text-emerald-400 font-semibold">
            -{sim.unoptimizedFuelL > 0 ? Math.round((1 - sim.fuelSavedL / Math.max(1, sim.unoptimizedFuelL)) * 100) : 0}%
          </span>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-700/30 bg-slate-800/20 p-3">
          <div className="flex items-center gap-1.5 mb-1">
            <BatteryVerticalHigh size={10} className="text-emerald-400" />
            <span className="text-[10px] text-slate-500 dark:text-slate-500">Battery Cycles Saved</span>
          </div>
          <span className="text-sm font-mono text-emerald-400 font-semibold">
            +{Math.round(sim.batteryLifeExtended * 3)}
          </span>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-700/30 bg-slate-800/20 p-3">
          <div className="flex items-center gap-1.5 mb-1">
            <CurrencyNgn size={10} className="text-emerald-400" />
            <span className="text-[10px] text-slate-500 dark:text-slate-500">Monthly Savings at Scale</span>
          </div>
          <span className="text-sm font-mono text-emerald-400 font-semibold">
            ₦{Math.round(sim.moneySavedNgn * 30).toLocaleString()}
          </span>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-700/30 bg-slate-800/20 p-3">
          <div className="flex items-center gap-1.5 mb-1">
            <Cloud size={10} className="text-slate-500 dark:text-slate-500" />
            <span className="text-[10px] text-slate-500 dark:text-slate-500">Sync Queue</span>
          </div>
          <span className={cn(
            "text-sm font-mono font-semibold",
            sim.packetQueue > 0 ? "text-amber-400" : "text-emerald-400"
          )}>
            {sim.packetQueue > 0 ? `${sim.packetQueue.toFixed(0)} pending` : "Synced"}
          </span>
        </div>
      </div>
    </div>
  );
}