"use client";

import { motion } from "framer-motion";

type Props = {
  connected: boolean;
  status: string;
  timestamp: string;
  weather: string;
  windSpeed: number;
  simulationSpeed: number;
};

const buttonClass = "px-2 py-1 border border-[#39424b] text-[11px] bg-[#1a1f24] hover:bg-[#222a31]";

export function TopBar({ connected, status, timestamp, weather, windSpeed, simulationSpeed }: Props) {
  return (
    <header className="panel h-11 w-full flex items-center px-2 gap-2 text-[11px]">
      <div className="text-[#ff9800] font-semibold tracking-wide">INDUSTRY SIMULATOR</div>
      <div className="text-[#93a0ab]">Factory: Section 1</div>
      <div className="text-[#93a0ab]">Sim Time: {new Date(timestamp).toLocaleTimeString("en-GB", { hour12: false })}</div>
      <div className="text-[#93a0ab]">Date: {new Date(timestamp).toLocaleDateString()}</div>
      <div className="text-[#4fc3f7]">Weather: {weather}</div>
      <div className="text-[#4fc3f7]">Wind: {windSpeed.toFixed(1)} m/s</div>
      <motion.div
        animate={{ opacity: status === "CRITICAL" ? [1, 0.35, 1] : 1 }}
        transition={{ repeat: status === "CRITICAL" ? Infinity : 0, duration: 0.8 }}
        className={`px-2 py-1 border border-[#39424b] ml-auto ${
          status === "CRITICAL" ? "text-[#ef5350]" : status === "WARNING" ? "text-[#ffd54f]" : "text-[#66bb6a]"
        }`}
      >
        {connected ? `SYS ${status}` : "SYS DEGRADED"}
      </motion.div>
      <div className="text-[#93a0ab]">x{simulationSpeed}</div>
      <button type="button" className={buttonClass}>
        Play
      </button>
      <button type="button" className={buttonClass}>
        Pause
      </button>
      <button type="button" className={buttonClass}>
        Reset
      </button>
      <button type="button" className="px-2 py-1 border border-[#ef5350] text-[11px] text-[#ef5350] hover:bg-[#3a1717]">
        E-Stop
      </button>
      <button type="button" className={buttonClass}>
        Settings
      </button>
    </header>
  );
}
