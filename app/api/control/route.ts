import { getTelemetryHub } from "@/lib/server/telemetry-hub";
import { ControlPayload } from "@/lib/types";

export const runtime = "nodejs";

function isControlPayload(value: unknown): value is ControlPayload {
  if (!value || typeof value !== "object") return false;
  const data = value as Record<string, unknown>;
  return (
    (data.led === "green" || data.led === "yellow" || data.led === "red") &&
    typeof data.buzzer === "boolean" &&
    typeof data.relay === "boolean"
  );
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!isControlPayload(body)) {
    return Response.json({ error: "Invalid payload" }, { status: 400 });
  }

  try {
    await getTelemetryHub().publishControl(body);
    return Response.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Publish failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
