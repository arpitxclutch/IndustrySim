"use client";

import { ControlPayload, TelemetryFrame } from "@/lib/types";
import { Sparkline } from "@/components/scada/sparkline";

type Props = {
  frame: TelemetryFrame;
  history: { gas: number[]; temp: number[]; risk: number[] };
  onControl: (payload: ControlPayload) => void;
};

function fmt(v: number, suffix: string) {
  return `${v.toFixed(1)} ${suffix}`;
}

export function RightSidebar({ frame, history, onControl }: Props) {
  const riskColor = frame.riskScore > 75 ? "#ef5350" : frame.riskScore > 45 ? "#ffd54f" : "#66bb6a";

  return (
    <aside className="h-full w-full flex flex-col gap-1">
      <div className="panel">
        <div className="panel-header">Live Sensors</div>
        <div className="grid grid-cols-2 gap-1 p-2 text-[11px]">
          <Field k="Gas" v={fmt(frame.sensors.gas_ppm, "ppm")} />
          <Field k="Temp" v={fmt(frame.sensors.temperature, "°C")} />
          <Field k="Humidity" v={fmt(frame.sensors.humidity, "%")} />
          <Field k="Flame" v={frame.sensors.flame ? "DETECTED" : "NONE"} />
          <Field k="Motion" v={frame.sensors.motion ? "PRESENT" : "CLEAR"} />
          <Field k="Risk" v={`${frame.riskScore.toFixed(1)}%`} color={riskColor} />
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">AI Decision</div>
        <div className="p-2 text-[11px] space-y-1">
          <Line k="Predicted" v={frame.aiDecision.predictedEvent} />
          <Line k="Confidence" v={`${frame.aiDecision.confidence}%`} />
          <Line k="Safe Time" v={`${frame.aiDecision.safeTimeSeconds}s`} />
          <Line k="Root Cause" v={frame.aiDecision.rootCause} />
          <Line k="Loss" v={`${frame.aiDecision.productionLossPct}%`} />
          <div className="value-label">Actions</div>
          <ul className="list-disc ml-4 text-[#d7dde3]">
            {frame.aiDecision.actions.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
          <p className="text-[#93a0ab] border border-[#39424b] p-1 bg-[#111418]">{frame.aiDecision.reasoning}</p>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">Mini Trends</div>
        <div className="p-2 space-y-2">
          <div>
            <div className="value-label mb-1">Gas</div>
            <Sparkline values={history.gas} color="#ffd54f" />
          </div>
          <div>
            <div className="value-label mb-1">Temperature</div>
            <Sparkline values={history.temp} color="#ff9800" />
          </div>
          <div>
            <div className="value-label mb-1">Risk</div>
            <Sparkline values={history.risk} color="#ef5350" />
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">Scenario Planner</div>
        <div className="p-2 text-[11px] space-y-1 max-h-36 overflow-auto">
          {frame.scenarios.map((scenario) => (
            <div key={scenario.id} className="border border-[#39424b] p-1 bg-[#111418]">
              <div className="text-[#4fc3f7]">{scenario.title}</div>
              <div className="value-label">Risk {scenario.risk.toFixed(1)}% | Cost {scenario.cost.toFixed(1)}</div>
              <div className="text-[#93a0ab]">{scenario.explanation}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel flex-1 min-h-0">
        <div className="panel-header">Alarm History / Active Alerts</div>
        <div className="p-2 text-[11px] grid grid-cols-1 gap-1 overflow-auto h-[calc(100%-30px)]">
          {frame.alarmHistory.map((alarm) => (
            <div key={alarm} className="text-[#ef5350] border border-[#39424b] bg-[#111418] px-1 py-0.5">
              {alarm}
            </div>
          ))}
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">Control Publisher</div>
        <div className="p-2 grid grid-cols-3 gap-1 text-[10px]">
          <button type="button" className="border border-[#39424b] px-1 py-1 hover:bg-[#222a31]" onClick={() => onControl({ led: "green", buzzer: false, relay: true })}>
            Normal
          </button>
          <button type="button" className="border border-[#39424b] px-1 py-1 hover:bg-[#222a31]" onClick={() => onControl({ led: "yellow", buzzer: false, relay: true })}>
            Caution
          </button>
          <button type="button" className="border border-[#ef5350] text-[#ef5350] px-1 py-1 hover:bg-[#3a1717]" onClick={() => onControl({ led: "red", buzzer: true, relay: false })}>
            Emergency
          </button>
        </div>
      </div>
    </aside>
  );
}

function Field({ k, v, color }: { k: string; v: string; color?: string }) {
  return (
    <div className="border border-[#39424b] px-1 py-1 bg-[#111418]">
      <div className="value-label">{k}</div>
      <div className="value-text" style={{ color }}>
        {v}
      </div>
    </div>
  );
}

function Line({ k, v }: { k: string; v: string }) {
  return (
    <div className="grid grid-cols-[88px_1fr] gap-2">
      <div className="value-label">{k}</div>
      <div className="value-text">{v}</div>
    </div>
  );
}
