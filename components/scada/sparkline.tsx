"use client";

import { useMemo } from "react";
import * as d3 from "d3";

type Props = {
  values: number[];
  color: string;
};

export function Sparkline({ values, color }: Props) {
  const path = useMemo(() => {
    if (!values.length) return "";
    const width = 180;
    const height = 40;
    const x = d3
      .scaleLinear()
      .domain([0, Math.max(values.length - 1, 1)])
      .range([0, width]);
    const y = d3
      .scaleLinear()
      .domain([d3.min(values) ?? 0, d3.max(values) ?? 1])
      .range([height, 0]);
    const line = d3
      .line<number>()
      .x((_, i) => x(i))
      .y((v) => y(v));

    return line(values) ?? "";
  }, [values]);

  return (
    <svg width="180" height="40" className="block bg-[#111418] border border-[#39424b]">
      <path d={path} fill="none" stroke={color} strokeWidth="1.5" />
    </svg>
  );
}
