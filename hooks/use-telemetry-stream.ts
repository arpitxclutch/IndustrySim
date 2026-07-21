"use client";

import { useEffect, useMemo, useState } from "react";
import { TelemetryFrame } from "@/lib/types";

const defaultFrame: TelemetryFrame = {
  timestamp: new Date().toISOString(),
  tick: 0,
  weather: "Dry",
  windSpeed: 5,
  simulationSpeed: 1,
  running: true,
  sensors: {
    gas_ppm: 0,
    temperature: 0,
    humidity: 0,
    flame: false,
    motion: false,
  },
  riskScore: 0,
  predictedEvent: "Initializing",
  assets: [],
  gasCloud: [],
  heatMap: [],
  alerts: [],
  alarmHistory: [],
  aiDecision: {
    predictedEvent: "Initializing",
    confidence: 0,
    safeTimeSeconds: 0,
    rootCause: "",
    actions: [],
    productionLossPct: 0,
    reasoning: "Awaiting data stream",
  },
  scenarios: [],
  events: [],
};

export function useTelemetryStream() {
  const [frame, setFrame] = useState<TelemetryFrame>(defaultFrame);
  const [connected, setConnected] = useState(false);
  const [history, setHistory] = useState<{ gas: number[]; temp: number[]; risk: number[] }>({
    gas: [],
    temp: [],
    risk: [],
  });

  useEffect(() => {
    const source = new EventSource("/api/stream");

    source.onopen = () => setConnected(true);
    source.onerror = () => setConnected(false);

    source.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data) as TelemetryFrame;
        setFrame(parsed);
        setHistory((prev) => ({
          gas: [...prev.gas, parsed.sensors.gas_ppm].slice(-40),
          temp: [...prev.temp, parsed.sensors.temperature].slice(-40),
          risk: [...prev.risk, parsed.riskScore].slice(-40),
        }));
      } catch {
        setConnected(false);
      }
    };

    return () => {
      source.close();
    };
  }, []);

  const status = useMemo(() => {
    if (!connected) return "DEGRADED";
    if (frame.riskScore > 75) return "CRITICAL";
    if (frame.riskScore > 45) return "WARNING";
    return "NORMAL";
  }, [connected, frame.riskScore]);

  return { frame, connected, status, history };
}
