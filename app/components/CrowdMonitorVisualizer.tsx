"use client";

import { useState, useEffect, useReducer } from "react";
import { motion } from "framer-motion";
import { 
  Cpu, 
  Wifi, 
  Radio, 
  AlertTriangle, 
  Activity, 
  UserPlus, 
  UserMinus, 
  Play, 
  Pause, 
  RotateCcw, 
  ExternalLink,
  ShieldCheck
} from "lucide-react";
import { sfx } from "./audio";

interface CrowdVisualizerProps {
  onClose?: () => void;
  isEmbedded?: boolean;
}

type Direction = "entry" | "exit";
type TrafficEvent = { id: number; direction: Direction; occupancy: number; at: number; alarm: boolean };
type Simulation = { entries: number; exits: number; history: TrafficEvent[]; running: boolean };
type Action =
  | { type: "toggle" }
  | { type: "reset" }
  | { type: "manual"; direction: Direction; capacity: number; at: number }
  | { type: "auto"; roll: number; capacity: number; at: number };

const initialSimulation: Simulation = { entries: 0, exits: 0, history: [], running: false };
const trafficDelays = { low: [3500, 6500], medium: [1800, 4000], high: [1000, 2200] } as const;

function reduceSimulation(state: Simulation, action: Action): Simulation {
  if (action.type === "reset") return initialSimulation;
  if (action.type === "toggle") return { ...state, running: !state.running };

  const occupancy = state.entries - state.exits;
  let direction: Direction;
  if (action.type === "auto") {
    if (!state.running) return state;
    // Favor arrivals when quiet and departures as the space fills.
    const arrivalChance = 0.85 - 0.6 * (occupancy / action.capacity);
    direction = occupancy === 0 || (occupancy < action.capacity && action.roll < arrivalChance) ? "entry" : "exit";
  } else {
    direction = action.direction;
  }
  if (direction === "exit" && occupancy === 0) return state;

  const entries = state.entries + Number(direction === "entry");
  const exits = state.exits + Number(direction === "exit");
  const threshold = Math.ceil(action.capacity * 5 / 6);
  const event = {
    id: entries + exits, direction, occupancy: entries - exits, at: action.at,
    alarm: occupancy < threshold && entries - exits >= threshold,
  };
  return { ...state, entries, exits, history: [...state.history.slice(-10), event] };
}

export function CrowdMonitorVisualizer({ isEmbedded = false }: CrowdVisualizerProps) {
  const [simulation, dispatch] = useReducer(reduceSimulation, initialSimulation);
  const [maxCapacity, setMaxCapacity] = useState(30);
  const [intensity, setIntensity] = useState<keyof typeof trafficDelays>("medium");
  const [activeTab, setActiveTab] = useState<"hardware" | "telemetry" | "architecture">("hardware");
  const [flashingEvent, setFlashingEvent] = useState<TrafficEvent>();

  const { entries: totalEntries, exits: totalExits, running: isAutoStreaming, history: densityHistory } = simulation;
  const crowdCount = totalEntries - totalExits;
  const lastEvent = densityHistory.at(-1);
  const criticalThreshold = Math.ceil(maxCapacity * 5 / 6);
  const warningThreshold = Math.ceil(maxCapacity * 2 / 3);
  const isAlertThreshold = crowdCount >= criticalThreshold;
  const isWarningThreshold = crowdCount >= warningThreshold && !isAlertThreshold;
  const occupancyPercent = Math.round(crowdCount / maxCapacity * 100);
  const chartScale = Math.max(maxCapacity, ...densityHistory.map(event => event.occupancy));
  const packetStreaming = !!lastEvent && flashingEvent === lastEvent;
  const entryTriggered = packetStreaming && lastEvent.direction === "entry";
  const exitTriggered = packetStreaming && lastEvent.direction === "exit";

  useEffect(() => {
    if (!lastEvent) return;
    setFlashingEvent(lastEvent);
    sfx.playSensorBeep(lastEvent.direction === "entry");
    if (lastEvent.alarm) sfx.playBuzzerAlert();
    const timeout = window.setTimeout(() => setFlashingEvent(undefined), 750);
    return () => window.clearTimeout(timeout);
  }, [lastEvent]);

  useEffect(() => {
    if (!isAutoStreaming) return;
    let timer: number | undefined;
    const schedule = () => {
      window.clearTimeout(timer);
      if (document.hidden) return;
      const [min, max] = trafficDelays[intensity];
      timer = window.setTimeout(() => {
        if (document.hidden) return;
        dispatch({ type: "auto", roll: Math.random(), capacity: maxCapacity, at: Date.now() });
        schedule();
      }, min + Math.random() * (max - min));
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [isAutoStreaming, intensity, maxCapacity]);

  return (
    <div className={`w-full rounded-2xl bg-[#0a0d14] border border-white/10 overflow-hidden shadow-2xl relative ${isEmbedded ? "" : "p-4 sm:p-6"}`}>
      {/* Background Cyberpunk Ambient Glow */}
      <div className="absolute inset-0 bg-grid-mesh opacity-20 pointer-events-none" />
      <div className={`absolute top-0 right-0 w-72 h-72 rounded-full blur-3xl pointer-events-none transition-all duration-700 ${
        isAlertThreshold 
          ? "bg-red-500/20" 
          : isWarningThreshold 
          ? "bg-amber-500/20" 
          : "bg-[#e65c24]/15"
      }`} />

      {/* Header HUD Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10 font-mono text-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#e65c24]/10 border border-[#e65c24]/30 flex items-center justify-center text-[#e65c24]">
            <Radio className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-syne font-bold text-white text-sm">IOT CROWD TELEMETRY HUB</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
                SIMULATED
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Simulated sensor data · Runs in this browser</p>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1 bg-[#121622] p-1 rounded-xl border border-white/10">
          <button
            onClick={() => { sfx.playClick(); setActiveTab("hardware"); }}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "hardware" 
                ? "bg-[#e65c24] text-white shadow-md shadow-orange-500/20" 
                : "text-slate-400 hover:text-white"
            }`}
          >
            Hardware Twin
          </button>
          <button
            onClick={() => { sfx.playClick(); setActiveTab("telemetry"); }}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "telemetry" 
                ? "bg-[#e65c24] text-white shadow-md shadow-orange-500/20" 
                : "text-slate-400 hover:text-white"
            }`}
          >
            Telemetry Chart
          </button>
          <button
            onClick={() => { sfx.playClick(); setActiveTab("architecture"); }}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "architecture" 
                ? "bg-[#e65c24] text-white shadow-md shadow-orange-500/20" 
                : "text-slate-400 hover:text-white"
            }`}
          >
            Pipeline Flow
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="relative z-10 py-5 space-y-6">
        {/* Status Alarm Banner */}
        <div className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 transition-all duration-300 ${
          isAlertThreshold
            ? "bg-red-500/15 border-red-500/40 text-red-200 animate-pulse shadow-lg shadow-red-500/20"
            : isWarningThreshold
            ? "bg-amber-500/10 border-amber-500/30 text-amber-200"
            : "bg-emerald-500/10 border-emerald-500/25 text-emerald-300"
        }`}>
          <div className="flex items-center gap-2.5 font-mono text-xs">
            {isAlertThreshold ? (
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span className="font-bold">
              {isAlertThreshold
                ? "SIMULATED ALARM: CRITICAL DENSITY THRESHOLD REACHED"
                : isWarningThreshold
                ? "MODERATE TRAFFIC: APPROACHING SAFE CAPACITY LIMIT"
                : "NORMAL SYSTEM STATE: TRAFFIC FLOW WITHIN SAFE LIMITS"}
            </span>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs">
            <span className="text-slate-400">Capacity:</span>
            <span className="font-bold text-white">{crowdCount} / {maxCapacity}</span>
            <div className="w-20 h-2 bg-slate-800 rounded-full overflow-hidden border border-white/10">
              <div 
                className={`h-full transition-all duration-500 ${
                  isAlertThreshold ? "bg-red-500" : isWarningThreshold ? "bg-amber-400" : "bg-emerald-400"
                }`}
                style={{ width: `${Math.min(100, occupancyPercent)}%` }}
              />
            </div>
            <span className="font-bold">{occupancyPercent}%</span>
          </div>
        </div>

        {/* Interactive Control Console */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-white/5 border border-white/10 font-mono text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => dispatch({ type: "manual", direction: "entry", capacity: maxCapacity, at: Date.now() })}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold tracking-wider hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>SIMULATE ENTRY (+1)</span>
            </button>

            <button
              onClick={() => dispatch({ type: "manual", direction: "exit", capacity: maxCapacity, at: Date.now() })}
              disabled={crowdCount === 0}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 disabled:opacity-40 text-white font-bold tracking-wider hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2"
            >
              <UserMinus className="w-4 h-4" />
              <span>SIMULATE EXIT (-1)</span>
            </button>

            <button
              onClick={() => {
                sfx.playClick();
                dispatch({ type: "toggle" });
              }}
              className={`px-4 py-2.5 rounded-xl border font-bold transition-all flex items-center gap-2 ${
                isAutoStreaming
                  ? "bg-amber-500 text-black border-amber-400 shadow-lg shadow-amber-500/20 animate-pulse"
                  : "bg-white/10 text-slate-200 border-white/10 hover:border-white/30"
              }`}
            >
              {isAutoStreaming ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isAutoStreaming ? "PAUSE AUTOMATIC TRAFFIC" : "START AUTOMATIC TRAFFIC"}</span>
            </button>
          </div>

          <button
            onClick={() => { sfx.playClick(); dispatch({ type: "reset" }); }}
            className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white transition-all flex items-center gap-1.5"
            title="Reset event history and stop automatic traffic"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
        <div className="flex flex-wrap gap-3 font-mono text-xs text-slate-300">
          <label className="flex items-center gap-2">
            Crowd capacity
            <select value={maxCapacity} onChange={event => setMaxCapacity(Number(event.target.value))}
              className="rounded-lg border border-white/10 bg-[#121622] px-2 py-1.5 text-white">
              {[10, 20, 30, 50, 75, 100].map(capacity => <option key={capacity} value={capacity}>{capacity}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2">
            Traffic intensity
            <select value={intensity} onChange={event => setIntensity(event.target.value as keyof typeof trafficDelays)}
              className="rounded-lg border border-white/10 bg-[#121622] px-2 py-1.5 text-white">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
          <span className="self-center text-slate-400">
            {lastEvent ? <>Last event: {lastEvent.direction} at <time dateTime={new Date(lastEvent.at).toISOString()}>
              {new Date(lastEvent.at).toLocaleTimeString()}
            </time></> : "No events yet"}
          </span>
        </div>

        {/* TAB 1: HARDWARE INTERACTIVE SCHEMATIC */}
        {activeTab === "hardware" && (
          <div className="space-y-6">
            {/* Interactive Hardware Visual Board */}
            <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-b from-[#111622] to-[#0c0f17] border border-white/10 relative overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                
                {/* 1. ENTRY IR SENSOR MODULE */}
                <div className={`p-4 rounded-xl border transition-all duration-300 relative ${
                  entryTriggered 
                    ? "bg-emerald-500/20 border-emerald-400 shadow-xl shadow-emerald-500/30 scale-105" 
                    : "bg-white/5 border-white/10"
                }`}>
                  <div className="flex items-center justify-between text-xs font-mono mb-2">
                    <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${entryTriggered ? "bg-emerald-400 animate-ping" : "bg-emerald-500"}`} />
                      IR SENSOR 1 (ENTRY)
                    </span>
                    <span className="text-[10px] text-slate-400">PIN: GPIO 26</span>
                  </div>

                  {/* Beam Visualizer */}
                  <div className="h-16 rounded-lg bg-black/50 border border-white/5 relative flex items-center justify-between px-3 overflow-hidden">
                    <div className="flex flex-col items-center">
                      <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 shadow-md shadow-emerald-500/50" />
                      <span className="text-[8px] font-mono text-slate-400 mt-1">EMITTER</span>
                    </div>

                    {/* Animated Laser Beam */}
                    <div className="flex-1 mx-2 relative flex items-center justify-center">
                      <div className={`w-full h-1 rounded-full transition-all duration-300 ${
                        entryTriggered 
                          ? "bg-red-500 h-2 shadow-lg shadow-red-500" 
                          : "bg-emerald-400/60 shadow-sm shadow-emerald-400/50"
                      }`} />
                      {entryTriggered && (
                        <motion.div 
                          initial={{ scale: 0 }}
                          animate={{ scale: [1, 1.5, 0] }}
                          className="absolute text-xs"
                        >
                          🚶
                        </motion.div>
                      )}
                    </div>

                    <div className="flex flex-col items-center">
                      <div className="w-3.5 h-3.5 rounded-full bg-emerald-500/80" />
                      <span className="text-[8px] font-mono text-slate-400 mt-1">RECEIVER</span>
                    </div>
                  </div>

                  {/* Status Indicator */}
                  <div className="flex items-center justify-between mt-3 text-[11px] font-mono">
                    <span className="text-slate-400">Entry LED (GPIO 2):</span>
                    <span className={`px-2 py-0.5 rounded font-bold ${
                      entryTriggered 
                        ? "bg-emerald-500 text-black shadow-md shadow-emerald-500/40" 
                        : "bg-slate-800 text-slate-400"
                    }`}>
                      {entryTriggered ? "HIGH (FLASH)" : "LOW (READY)"}
                    </span>
                  </div>
                </div>

                {/* 2. ESP32 CORE MICROCONTROLLER */}
                <div className="p-5 rounded-2xl bg-[#090b10] border-2 border-[#e65c24]/40 relative text-center space-y-3 shadow-2xl group">
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#e65c24] text-white font-mono text-[10px] font-bold uppercase tracking-wider shadow-md shadow-orange-500/30">
                    ESP-WROOM-32 MCU
                  </div>

                  {/* ESP32 Chip Visual */}
                  <div className="w-16 h-16 mx-auto rounded-xl bg-gradient-to-br from-slate-800 to-slate-950 border border-white/20 flex flex-col items-center justify-center relative shadow-inner">
                    <Cpu className={`w-7 h-7 transition-colors ${packetStreaming ? "text-emerald-400 animate-pulse" : "text-[#e65c24]"}`} />
                    <span className="text-[8px] font-mono text-slate-400 mt-0.5 font-bold">240MHz</span>
                  </div>

                  <div className="space-y-1">
                    <h5 className="font-mono text-xs font-bold text-white flex items-center justify-center gap-1.5">
                      <Wifi className={`w-3.5 h-3.5 ${packetStreaming ? "text-cyan-400 animate-ping" : "text-slate-400"}`} />
                      <span>Wi-Fi Telemetry Stream</span>
                    </h5>
                    <p className="text-[10px] font-mono text-slate-400">POST /api/sensor (JSON)</p>
                  </div>

                  {/* Piezo Buzzer Status */}
                  <div className={`p-2 rounded-lg border font-mono text-[11px] flex items-center justify-between ${
                    isAlertThreshold
                      ? "bg-red-500/20 border-red-500 text-red-300 font-bold animate-bounce shadow-lg shadow-red-500/40"
                      : "bg-white/5 border-white/5 text-slate-400"
                  }`}>
                    <span>Buzzer (GPIO 25):</span>
                    <span>{isAlertThreshold ? "🔊 BEEPING" : "SILENT"}</span>
                  </div>
                </div>

                {/* 3. EXIT IR SENSOR MODULE */}
                <div className={`p-4 rounded-xl border transition-all duration-300 relative ${
                  exitTriggered 
                    ? "bg-cyan-500/20 border-cyan-400 shadow-xl shadow-cyan-500/30 scale-105" 
                    : "bg-white/5 border-white/10"
                }`}>
                  <div className="flex items-center justify-between text-xs font-mono mb-2">
                    <span className="text-cyan-400 font-bold flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${exitTriggered ? "bg-cyan-400 animate-ping" : "bg-cyan-500"}`} />
                      IR SENSOR 2 (EXIT)
                    </span>
                    <span className="text-[10px] text-slate-400">PIN: GPIO 27</span>
                  </div>

                  {/* Beam Visualizer */}
                  <div className="h-16 rounded-lg bg-black/50 border border-white/5 relative flex items-center justify-between px-3 overflow-hidden">
                    <div className="flex flex-col items-center">
                      <div className="w-3.5 h-3.5 rounded-full bg-cyan-500 shadow-md shadow-cyan-500/50" />
                      <span className="text-[8px] font-mono text-slate-400 mt-1">EMITTER</span>
                    </div>

                    {/* Animated Laser Beam */}
                    <div className="flex-1 mx-2 relative flex items-center justify-center">
                      <div className={`w-full h-1 rounded-full transition-all duration-300 ${
                        exitTriggered 
                          ? "bg-amber-400 h-2 shadow-lg shadow-amber-400" 
                          : "bg-cyan-400/60 shadow-sm shadow-cyan-400/50"
                      }`} />
                      {exitTriggered && (
                        <motion.div 
                          initial={{ scale: 0 }}
                          animate={{ scale: [1, 1.5, 0] }}
                          className="absolute text-xs"
                        >
                          🏃‍♂️
                        </motion.div>
                      )}
                    </div>

                    <div className="flex flex-col items-center">
                      <div className="w-3.5 h-3.5 rounded-full bg-cyan-500/80" />
                      <span className="text-[8px] font-mono text-slate-400 mt-1">RECEIVER</span>
                    </div>
                  </div>

                  {/* Status Indicator */}
                  <div className="flex items-center justify-between mt-3 text-[11px] font-mono">
                    <span className="text-slate-400">Exit LED (GPIO 33):</span>
                    <span className={`px-2 py-0.5 rounded font-bold ${
                      exitTriggered 
                        ? "bg-cyan-400 text-black shadow-md shadow-cyan-400/40" 
                        : "bg-slate-800 text-slate-400"
                    }`}>
                      {exitTriggered ? "HIGH (FLASH)" : "LOW (READY)"}
                    </span>
                  </div>
                </div>

              </div>
            </div>


          </div>
        )}

        {/* TAB 2: LIVE TELEMETRY SPARKLINE & STATS */}
        {activeTab === "telemetry" && (
          <div className="space-y-6">
            {/* Live Sparkline Graph */}
            <div className="p-5 rounded-2xl bg-[#0e121c] border border-white/10 space-y-4">
              <div className="flex items-center justify-between font-mono text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <Activity className="w-4 h-4 text-[#e65c24]" />
                  <span className="font-bold text-white">SIMULATED CROWD HISTORY</span>
                </div>
                <span className="text-slate-400">LAST 11 EVENTS</span>
              </div>

              {/* Sparkline Visual */}
              <div className="h-40 flex items-stretch gap-2 px-2 border-b border-l border-white/10 relative mb-4">
                {/* Threshold Reference Line */}
                <div className="absolute left-0 right-0 z-10 border-b border-dashed border-red-500/50 pointer-events-none flex justify-end pr-2 text-[10px] font-mono text-red-400"
                    style={{ bottom: `${criticalThreshold / chartScale * 100}%` }}>
                  CRITICAL THRESHOLD ({criticalThreshold})
                </div>

                {densityHistory.length === 0 && <p className="m-auto text-xs text-slate-400">Start traffic or simulate an entry to plot occupancy.</p>}
                {densityHistory.map(event => {
                  const val = event.occupancy;
                  const heightPercent = val / chartScale * 100;
                  const isHigh = val >= criticalThreshold;
                  return (
                    <div key={event.id} title={`${event.direction} · ${new Date(event.at).toLocaleTimeString()} · ${val} inside`}
                      className="flex-1 min-w-0 flex flex-col justify-end items-center group relative">
                      <motion.div
                        layout
                        initial={{ height: 0 }}
                        animate={{ height: `${heightPercent}%` }}
                        transition={{ duration: 0.3 }}
                        className={`w-full rounded-t transition-all ${
                          isHigh 
                            ? "bg-gradient-to-t from-red-600 to-red-400" 
                            : val >= warningThreshold
                            ? "bg-gradient-to-t from-amber-600 to-amber-400" 
                            : "bg-gradient-to-t from-emerald-600 to-teal-400"
                        }`}
                      />
                      <span className="absolute top-full text-[9px] font-mono text-slate-400 opacity-60 group-hover:opacity-100">
                        {val}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <span className="text-slate-400 text-[10px] uppercase">Current Inside</span>
                <p className="text-xl font-bold text-white mt-1">{crowdCount} heads</p>
              </div>
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <span className="text-slate-400 text-[10px] uppercase">Total Inflow</span>
                <p className="text-xl font-bold text-emerald-400 mt-1">+{totalEntries}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <span className="text-slate-400 text-[10px] uppercase">Total Outflow</span>
                <p className="text-xl font-bold text-cyan-400 mt-1">-{totalExits}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <span className="text-slate-400 text-[10px] uppercase">Last Event</span>
                <p className="text-xl font-bold text-purple-400 mt-1">{lastEvent ? new Date(lastEvent.at).toLocaleTimeString() : "—"}</p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PIPELINE ARCHITECTURE FLOW */}
        {activeTab === "architecture" && (
          <div className="p-6 rounded-2xl bg-[#0e121c] border border-white/10 space-y-6">
            <div className="space-y-1">
              <h4 className="font-syne font-bold text-white text-base">HARDWARE-TO-CLOUD DATAFLOW PIPELINE</h4>
              <p className="text-xs font-space text-slate-400">Architecture of the original hardware project. This simulator runs entirely in the browser.</p>
            </div>

            {/* Step-by-Step Flow Nodes */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 relative font-mono text-xs">
              {[
                { title: "1. DETECTION", desc: "Dual IR Sensors detect bidirectional beam break (GPIO 26/27)", tag: "Sensors" },
                { title: "2. EDGE COMPUTE", desc: "ESP32 captures state changes & increments local tally", tag: "ESP32" },
                { title: "3. WI-FI HTTP", desc: "ESP32 dispatches authenticated JSON payload over Wi-Fi", tag: "REST Post" },
                { title: "4. FLASK BACKEND", desc: "Python Flask routes compute live delta & write history logs", tag: "REST API" },
                { title: "5. WEB DASHBOARD", desc: "Client polling updates live Chart.js cards & triggers buzzer", tag: "Frontend" },
              ].map((step, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col justify-between space-y-3 relative group hover:border-[#e65c24]/50 transition-colors">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-[#e65c24]">{step.tag}</span>
                    <h5 className="font-bold text-white">{step.title}</h5>
                    <p className="text-[11px] text-slate-300 font-space leading-relaxed">{step.desc}</p>
                  </div>
                  <div className="w-2 h-2 rounded-full bg-emerald-400" />
                </div>
              ))}
            </div>

            {/* Hardware Pinout Table */}
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2 font-mono text-xs">
              <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">ESP32 Pinout Configuration:</span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-slate-300 text-[11px]">
                <div className="p-2 rounded bg-white/5 border border-white/5">Entry IR: <span className="text-[#e65c24] font-bold">GPIO 26</span></div>
                <div className="p-2 rounded bg-white/5 border border-white/5">Exit IR: <span className="text-[#e65c24] font-bold">GPIO 27</span></div>
                <div className="p-2 rounded bg-white/5 border border-white/5">Entry LED: <span className="text-emerald-400 font-bold">GPIO 2</span></div>
                <div className="p-2 rounded bg-white/5 border border-white/5">Exit LED: <span className="text-cyan-400 font-bold">GPIO 33</span></div>
                <div className="p-2 rounded bg-white/5 border border-white/5">Alarm Buzzer: <span className="text-red-400 font-bold">GPIO 25</span></div>
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-4 font-mono text-xs text-slate-400 border-t border-white/10">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Project firmware: crowd_counter.ino</span>
            <span>•</span>
            <span>Project backend: app.py (Flask)</span>
          </div>

          <a
            href="https://github.com/PrakharpCse/crowd-density-monitoring-system"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold transition-all flex items-center gap-2 hover:border-[#e65c24]/50"
          >
            <span>View Full Source on GitHub</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#e65c24]" />
          </a>
        </div>
      </div>
    </div>
  );
}
