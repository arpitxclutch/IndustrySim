export type SensorPayload = {
  gas_ppm: number;
  temperature: number;
  humidity: number;
  flame: boolean;
  motion: boolean;
};

export type ControlPayload = {
  led: "green" | "yellow" | "red";
  buzzer: boolean;
  relay: boolean;
};

export type AssetStatus = "normal" | "warning" | "critical";

export type TwinAsset = {
  id: string;
  label: string;
  type:
    | "pipe"
    | "tank"
    | "reactor"
    | "boiler"
    | "valve"
    | "conveyor"
    | "fan"
    | "sensor"
    | "cctv"
    | "exit"
    | "sprinkler"
    | "worker"
    | "agv"
    | "robot"
    | "hvac"
    | "panel";
  x: number;
  y: number;
  status: AssetStatus;
  value?: string;
};

export type ScenarioResult = {
  id: string;
  title: string;
  risk: number;
  cost: number;
  explanation: string;
  control: ControlPayload;
};

export type AiDecision = {
  predictedEvent: string;
  confidence: number;
  safeTimeSeconds: number;
  rootCause: string;
  actions: string[];
  productionLossPct: number;
  reasoning: string;
};

export type TelemetryFrame = {
  timestamp: string;
  tick: number;
  weather: string;
  windSpeed: number;
  simulationSpeed: number;
  running: boolean;
  sensors: SensorPayload;
  riskScore: number;
  predictedEvent: string;
  assets: TwinAsset[];
  gasCloud: { x: number; y: number; intensity: number }[];
  heatMap: { x: number; y: number; intensity: number }[];
  alerts: string[];
  alarmHistory: string[];
  aiDecision: AiDecision;
  scenarios: ScenarioResult[];
  events: string[];
};
