# Industry Simulator (SCADA / Digital Twin)

Industrial-grade SCADA-style digital twin web application built with Next.js + TypeScript.

## Features

- Industrial HMI layout (top status bar, twin canvas, right monitoring panel, bottom event console)
- Live 2D schematic with connected assets (pipes, tank, boiler, reactor, valves, fan, workers, AGV, robot, HVAC, panel, CCTV, exits, sprinklers)
- Animated behavior: gas cloud, heat overlay, blinking alarms, moving worker, pulse flow connections
- Real-time simulation tick loop with risk engine and scenario planner
- AI decision panel with reasoning, confidence, safe time, root cause, recommended actions, production loss estimate
- MQTT sensor ingest contract: `gas_ppm`, `temperature`, `humidity`, `flame`, `motion`
- MQTT control publish contract: `{"led":"green|yellow|red","buzzer":bool,"relay":bool}`
- Seeded demo mode when MQTT is unavailable

## Architecture

- **UI Layer**: `components/scada/*` (React + Framer Motion + React Flow + D3 sparklines)
- **API Layer**: `app/api/stream/route.ts` (SSE stream), `app/api/control/route.ts` (control publishing)
- **Twin/Simulation Layer**: `lib/simulation/*` (assets, physics, risk engine, scenario planner, AI reasoning adapter)
- **Integration Layer**: `lib/server/telemetry-hub.ts` (MQTT subscribe/publish, demo fallback, frame assembly)

## Run locally

```bash
npm install
cp .env.example .env.local # optional
npm run dev
```

Open http://localhost:3000

## Environment variables

See `.env.example`.

- `MQTT_BROKER_URL`: broker URL (`mqtt://...` or `ws://...`)
- `MQTT_SENSOR_TOPIC`: default `factory/section1/sensors`
- `MQTT_CONTROL_TOPIC`: default `factory/section1/control`

## Demo script

1. Start app without MQTT credentials to use seeded telemetry.
2. Observe top bar status and simulation ticks.
3. Inspect digital twin schematic and select assets to open context menu actions.
4. Watch risk score, AI reasoning, scenario ranking, and mini trends in right panel.
5. Trigger emergency from Control Publisher and verify event console logs control command.

## Known limitations / next steps

- Physics model is simplified 2D diffusion/heat approximation for baseline demo.
- AI reasoning currently uses deterministic local adapter; provider-backed adapter can be plugged in behind the same interface.
- Play/Pause/Reset buttons are UI controls in baseline and can be connected to simulation control endpoints in next iteration.
