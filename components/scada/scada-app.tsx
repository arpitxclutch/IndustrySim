"use client";

import { useMemo } from "react";
import { EventConsole } from "@/components/scada/event-console";
import { RightSidebar } from "@/components/scada/right-sidebar";
import { TopBar } from "@/components/scada/top-bar";
import { TwinCanvas } from "@/components/scada/twin-canvas";
import { ControlPayload } from "@/lib/types";
import { useTelemetryStream } from "@/hooks/use-telemetry-stream";

export function ScadaApp() {
  const { frame, connected, status, history } = useTelemetryStream();

  const mergedEvents = useMemo(() => {
    const alerts = frame.alerts.map((a) => `${a}`);
    return [...alerts, ...frame.events].slice(0, 24);
  }, [frame.alerts, frame.events]);

  const publishControl = async (payload: ControlPayload) => {
    await fetch("/api/control", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => null);
  };

  return (
    <main className="h-screen w-screen flex flex-col gap-1 p-1">
      <TopBar
        connected={connected}
        status={status}
        timestamp={frame.timestamp}
        weather={frame.weather}
        windSpeed={frame.windSpeed}
        simulationSpeed={frame.simulationSpeed}
      />

      <div className="grid grid-cols-[3fr_1fr] gap-1 min-h-0 flex-1">
        <TwinCanvas frame={frame} onControl={publishControl} />
        <RightSidebar frame={frame} history={history} onControl={publishControl} />
      </div>

      <div className="h-40">
        <EventConsole events={mergedEvents} />
      </div>
    </main>
  );
}
