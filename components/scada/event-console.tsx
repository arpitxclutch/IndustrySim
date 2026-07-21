"use client";

type Props = {
  events: string[];
};

export function EventConsole({ events }: Props) {
  return (
    <section className="panel h-full min-h-0">
      <div className="panel-header">Industrial Event Console</div>
      <div className="h-[calc(100%-30px)] overflow-auto p-2 font-mono text-[11px] leading-5 bg-[#0c0f12]">
        {events.map((line) => (
          <div key={line} className="text-[#93a0ab] border-b border-[#1e252c]">
            {line}
          </div>
        ))}
      </div>
    </section>
  );
}
