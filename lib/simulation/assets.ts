import { TwinAsset } from "@/lib/types";

export const BASE_ASSETS: TwinAsset[] = [
  { id: "reactor-b", label: "Reactor B", type: "reactor", x: 180, y: 170, status: "normal" },
  { id: "tank-a", label: "Tank A", type: "tank", x: 80, y: 100, status: "normal" },
  { id: "boiler-1", label: "Boiler 1", type: "boiler", x: 300, y: 130, status: "normal" },
  { id: "pipe-main", label: "Pipe Main", type: "pipe", x: 160, y: 100, status: "normal", value: "flow 62%" },
  { id: "valve-v12", label: "Valve V12", type: "valve", x: 220, y: 100, status: "normal" },
  { id: "conveyor-1", label: "Conveyor 1", type: "conveyor", x: 100, y: 250, status: "normal" },
  { id: "fan-3", label: "Fan 3", type: "fan", x: 330, y: 250, status: "normal", value: "rpm 1220" },
  { id: "gas-s1", label: "Gas Sensor", type: "sensor", x: 240, y: 160, status: "normal" },
  { id: "temp-s1", label: "Temp Sensor", type: "sensor", x: 140, y: 180, status: "normal" },
  { id: "sprinkler-b", label: "Sprinkler B", type: "sprinkler", x: 260, y: 220, status: "normal" },
  { id: "worker-1", label: "Worker A", type: "worker", x: 60, y: 260, status: "normal" },
  { id: "agv-1", label: "AGV 1", type: "agv", x: 180, y: 280, status: "normal" },
  { id: "robot-1", label: "Robot Arm", type: "robot", x: 300, y: 300, status: "normal" },
  { id: "hvac-1", label: "HVAC", type: "hvac", x: 360, y: 80, status: "normal" },
  { id: "panel-1", label: "Electrical Panel", type: "panel", x: 360, y: 180, status: "normal" },
  { id: "cctv-1", label: "CCTV", type: "cctv", x: 40, y: 40, status: "normal" },
  { id: "exit-b", label: "Exit B", type: "exit", x: 20, y: 320, status: "normal" },
];
