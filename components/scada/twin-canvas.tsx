"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import ReactFlow, { Background, Edge, MiniMap, Node, Position } from "reactflow";
import "reactflow/dist/style.css";
import { ControlPayload, TelemetryFrame } from "@/lib/types";

type Props = {
  frame: TelemetryFrame;
  onControl: (payload: ControlPayload) => void;
};

const edgePairs: [string, string][] = [
  ["tank-a", "pipe-main"],
  ["pipe-main", "valve-v12"],
  ["valve-v12", "reactor-b"],
  ["reactor-b", "boiler-1"],
  ["reactor-b", "fan-3"],
  ["reactor-b", "sprinkler-b"],
  ["conveyor-1", "agv-1"],
  ["panel-1", "robot-1"],
  ["hvac-1", "fan-3"],
];

const statusColor = {
  normal: "#66bb6a",
  warning: "#ffd54f",
  critical: "#ef5350",
};

export function TwinCanvas({ frame, onControl }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const nodes = useMemo<Node[]>(
    () =>
      frame.assets.map((asset) => ({
        id: asset.id,
        position: { x: asset.x, y: asset.y },
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
        style: {
          borderRadius: 0,
          border: `1px solid ${statusColor[asset.status]}`,
          background: "#1a1f24",
          color: "#d7dde3",
          fontSize: 10,
          width: 86,
          padding: 4,
        },
        data: {
          label: (
            <div className="leading-tight">
              <div>{asset.label}</div>
              <div className="text-[#93a0ab] text-[9px]">{asset.value ?? asset.type}</div>
            </div>
          ),
        },
      })),
    [frame.assets],
  );

  const edges = useMemo<Edge[]>(
    () =>
      edgePairs.map(([source, target], index) => ({
        id: `e-${source}-${target}`,
        source,
        target,
        animated: index % 2 === 0,
        style: { stroke: "#4fc3f7", strokeWidth: 1 },
      })),
    [],
  );

  const selected = frame.assets.find((a) => a.id === selectedId) ?? null;

  return (
    <div className="panel relative h-full w-full">
      <div className="panel-header">Digital Twin Schematic</div>
      <div className="h-[calc(100%-30px)] relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodeClick={(_, node) => setSelectedId(node.id)}
          fitView
          fitViewOptions={{ padding: 0.12 }}
          panOnDrag
          zoomOnScroll
          minZoom={0.4}
          maxZoom={1.6}
          nodesDraggable={false}
        >
          <MiniMap
            pannable
            zoomable
            nodeColor={(n) => {
              const id = String(n.id);
              const asset = frame.assets.find((a) => a.id === id);
              return asset ? statusColor[asset.status] : "#39424b";
            }}
            maskColor="rgba(0,0,0,0.45)"
            style={{ borderRadius: 0, backgroundColor: "#1a1f24", border: "1px solid #39424b" }}
          />
          <Background gap={16} size={1} color="#2b3239" />
        </ReactFlow>

        <svg className="absolute inset-0 pointer-events-none">
          {frame.heatMap.map((p, i) => (
            <rect key={`h-${i}-${p.x}-${p.y}`} x={p.x} y={p.y} width={12} height={12} fill="#ff9800" opacity={Math.min(0.7, p.intensity * 0.75)} />
          ))}
          {frame.gasCloud.map((p, i) => (
            <circle key={`g-${i}-${p.x}-${p.y}`} cx={p.x + 6} cy={p.y + 6} r={4} fill="#ffd54f" opacity={Math.min(0.65, p.intensity * 0.7)} />
          ))}
        </svg>

        <motion.div
          animate={{ opacity: frame.riskScore > 70 ? [1, 0.4, 1] : 0.3 }}
          transition={{ repeat: Infinity, duration: 0.9 }}
          className="absolute top-2 right-2 text-[10px] border border-[#39424b] bg-[#111418] px-2 py-1 text-[#ef5350]"
        >
          {frame.riskScore > 70 ? "ALARM STROBE ACTIVE" : "ALARM IDLE"}
        </motion.div>

        {selected ? (
          <div className="absolute left-2 top-2 w-56 panel text-[11px] z-10">
            <div className="panel-header flex justify-between items-center">
              <span>Context Menu</span>
              <button type="button" onClick={() => setSelectedId(null)} className="text-[#93a0ab] hover:text-[#d7dde3]">
                x
              </button>
            </div>
            <div className="p-2 space-y-2">
              <div className="value-text">{selected.label}</div>
              <div className="value-label">Status: {selected.status.toUpperCase()}</div>
              <div className="value-label">Live: {selected.value ?? selected.type}</div>
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  className="border border-[#39424b] px-1 py-1 text-left hover:bg-[#222a31]"
                  onClick={() => onControl({ led: "yellow", buzzer: false, relay: true })}
                >
                  Set Caution
                </button>
                <button
                  type="button"
                  className="border border-[#39424b] px-1 py-1 text-left hover:bg-[#222a31]"
                  onClick={() => onControl({ led: "red", buzzer: true, relay: false })}
                >
                  Isolate Line
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
