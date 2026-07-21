import mqtt, { MqttClient } from "mqtt";
import {
  AiDecision,
  ControlPayload,
  SensorPayload,
  TelemetryFrame,
  TwinAsset,
} from "@/lib/types";
import { BASE_ASSETS } from "@/lib/simulation/assets";
import { buildAiDecision } from "@/lib/simulation/ai-reasoning";
import { createPhysicsState, projectField, stepPhysics } from "@/lib/simulation/physics";
import { classifyEvent, computeRiskScore } from "@/lib/simulation/risk-engine";
import { runScenarios } from "@/lib/simulation/scenario-planner";

const SENSOR_TOPIC = process.env.MQTT_SENSOR_TOPIC ?? "factory/section1/sensors";
const CONTROL_TOPIC = process.env.MQTT_CONTROL_TOPIC ?? "factory/section1/control";

const initialSensors: SensorPayload = {
  gas_ppm: 140,
  temperature: 29,
  humidity: 52,
  flame: false,
  motion: false,
};

type Hub = {
  getFrame: () => TelemetryFrame;
  publishControl: (payload: ControlPayload) => Promise<void>;
};

function createHub(): Hub {
  let tick = 0;
  let running = true;
  let sensors: SensorPayload = { ...initialSensors };
  let events: string[] = ["00:00:00 | System boot complete in demo mode"];
  let alarmHistory: string[] = [];
  let lastControl: ControlPayload = { led: "green", buzzer: false, relay: true };
  let weather = "Dry";
  let windSpeed = 6.2;
  let simulationSpeed = 1;
  let physicsState = createPhysicsState();

  const mqttUrl = process.env.MQTT_BROKER_URL;
  let client: MqttClient | null = null;

  if (mqttUrl) {
    client = mqtt.connect(mqttUrl, {
      username: process.env.MQTT_USERNAME,
      password: process.env.MQTT_PASSWORD,
      reconnectPeriod: 3000,
    });

    client.on("connect", () => {
      events = pushEvent(events, "MQTT connected, subscribing to sensor stream");
      client?.subscribe(SENSOR_TOPIC);
    });

    client.on("reconnect", () => {
      events = pushEvent(events, "MQTT reconnect attempt");
    });

    client.on("error", (err) => {
      events = pushEvent(events, `MQTT error: ${err.message}`);
    });

    client.on("message", (_topic, payload) => {
      try {
        const parsed = JSON.parse(payload.toString()) as Partial<SensorPayload>;
        sensors = {
          gas_ppm: Number(parsed.gas_ppm ?? sensors.gas_ppm),
          temperature: Number(parsed.temperature ?? sensors.temperature),
          humidity: Number(parsed.humidity ?? sensors.humidity),
          flame: Boolean(parsed.flame),
          motion: Boolean(parsed.motion),
        };
      } catch {
        events = pushEvent(events, "Invalid sensor payload ignored");
      }
    });
  } else {
    events = pushEvent(events, "MQTT not configured, using seeded demo stream");
  }

  setInterval(() => {
    tick += 1;
    if (!client) {
      sensors = demoSensorStep(sensors, tick);
    }

    if (tick % 90 === 0) {
      weather = ["Dry", "Cloudy", "Humid"][Math.floor((tick / 90) % 3)] ?? "Dry";
      windSpeed = Number((5 + Math.sin(tick / 120) * 2.4).toFixed(1));
    }

    physicsState = stepPhysics(physicsState, sensors, running);

    const riskScore = computeRiskScore(sensors);
    const predictedEvent = classifyEvent(riskScore, sensors);

    if (riskScore > 70) {
      alarmHistory = pushHistory(alarmHistory, `ALARM | ${predictedEvent} | risk ${riskScore.toFixed(1)}%`);
    }

    if (tick % 40 === 0) {
      events = pushEvent(events, `Tick ${tick} | gas ${sensors.gas_ppm.toFixed(0)} ppm | temp ${sensors.temperature.toFixed(1)}°C`);
    }

    if (tick % 120 === 0) {
      simulationSpeed = simulationSpeed >= 4 ? 1 : simulationSpeed + 1;
      running = true;
      events = pushEvent(events, `Simulation speed adjusted to x${simulationSpeed}`);
    }

    if (riskScore > 80 && tick % 20 === 0) {
      events = pushEvent(events, "High risk detected, awaiting operator action");
    }
  }, 1000);

  return {
    getFrame: () => {
      const riskScore = computeRiskScore(sensors);
      const predictedEvent = classifyEvent(riskScore, sensors);
      const scenarios = runScenarios(riskScore, sensors);
      const aiDecision: AiDecision = buildAiDecision(predictedEvent, scenarios, sensors);
      const alerts = alarmHistory.slice(-3).reverse();

      const assets: TwinAsset[] = BASE_ASSETS.map((asset) => {
        const next = { ...asset };
        if (asset.id === "worker-1") {
          next.x = 60 + Math.round(physicsState.workerOffset);
          next.y = 250 + Math.round(Math.sin(tick / 10) * 6);
        }
        if (asset.id === "gas-s1") {
          next.status = riskScore > 70 ? "critical" : riskScore > 40 ? "warning" : "normal";
          next.value = `${sensors.gas_ppm.toFixed(0)} ppm`;
        }
        if (asset.id === "temp-s1") {
          next.status = sensors.temperature > 50 ? "critical" : sensors.temperature > 40 ? "warning" : "normal";
          next.value = `${sensors.temperature.toFixed(1)} °C`;
        }
        if (asset.id === "fan-3") {
          next.value = lastControl.relay ? `rpm ${1000 + Math.round(riskScore * 3)}` : "rpm 0";
          next.status = lastControl.relay ? "normal" : "warning";
        }
        if (asset.id === "valve-v12") {
          next.status = lastControl.relay ? "warning" : "critical";
          next.value = lastControl.relay ? "open" : "closed";
        }
        if (asset.id === "sprinkler-b") {
          next.status = riskScore > 75 ? "warning" : "normal";
        }
        if (asset.id === "reactor-b") {
          next.status = riskScore > 80 ? "critical" : riskScore > 45 ? "warning" : "normal";
          next.value = `P ${(1.1 + riskScore / 100).toFixed(2)} bar`;
        }
        return next;
      });

      return {
        timestamp: new Date().toISOString(),
        tick,
        weather,
        windSpeed,
        simulationSpeed,
        running,
        sensors,
        riskScore,
        predictedEvent,
        assets,
        gasCloud: projectField(physicsState.gasField),
        heatMap: projectField(physicsState.heatField),
        alerts,
        alarmHistory: alarmHistory.slice(-10).reverse(),
        aiDecision,
        scenarios,
        events: events.slice(-18).reverse(),
      };
    },
    publishControl: async (payload: ControlPayload) => {
      lastControl = payload;
      events = pushEvent(
        events,
        `CTRL | led=${payload.led} buzzer=${payload.buzzer ? "on" : "off"} relay=${payload.relay ? "on" : "off"}`,
      );

      if (!client || !client.connected) {
        events = pushEvent(events, "Control buffered locally (MQTT unavailable)");
        return;
      }

      await new Promise<void>((resolve, reject) => {
        client?.publish(CONTROL_TOPIC, JSON.stringify(payload), { qos: 0 }, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    },
  };
}

function pushEvent(lines: string[], message: string) {
  const stamp = new Date().toLocaleTimeString("en-GB", { hour12: false });
  return [`${stamp} | ${message}`, ...lines].slice(0, 100);
}

function pushHistory(lines: string[], message: string) {
  const stamp = new Date().toLocaleTimeString("en-GB", { hour12: false });
  return [`${stamp} | ${message}`, ...lines].slice(0, 100);
}

function demoSensorStep(prev: SensorPayload, tick: number): SensorPayload {
  const wave = Math.sin(tick / 18);
  const hazardPulse = tick % 140 > 88 ? 1 : 0;
  const gas_ppm = Math.max(120, prev.gas_ppm * 0.74 + 220 + wave * 26 + hazardPulse * 380);
  const temperature = Math.max(26, prev.temperature * 0.7 + 31 + wave * 2.2 + hazardPulse * 15);
  const humidity = Math.max(24, Math.min(72, prev.humidity * 0.8 + 48 + Math.cos(tick / 30) * 1.4));

  return {
    gas_ppm: Number(gas_ppm.toFixed(1)),
    temperature: Number(temperature.toFixed(1)),
    humidity: Number(humidity.toFixed(1)),
    flame: hazardPulse === 1 && gas_ppm > 620,
    motion: tick % 16 < 9,
  };
}

const globalForHub = globalThis as unknown as {
  telemetryHub?: Hub;
};

export function getTelemetryHub(): Hub {
  if (!globalForHub.telemetryHub) {
    globalForHub.telemetryHub = createHub();
  }
  return globalForHub.telemetryHub;
}
