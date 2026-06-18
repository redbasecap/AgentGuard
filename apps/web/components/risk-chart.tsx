"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { riskSeries } from "../lib/demo-data";

export function RiskChart() {
  return (
    <div className="h-72 rounded-lg border border-line bg-panel/80 p-4">
      <div className="mb-4">
        <h2 className="font-semibold text-white">Action Decisions</h2>
        <p className="text-sm text-slate-400">Allowed, approval-required, and blocked actions by day.</p>
      </div>
      <ResponsiveContainer width="100%" height="82%">
        <BarChart data={riskSeries}>
          <CartesianGrid stroke="#1d3541" vertical={false} />
          <XAxis dataKey="name" tickLine={false} axisLine={false} stroke="#94a3b8" />
          <YAxis tickLine={false} axisLine={false} stroke="#94a3b8" />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.04)" }}
            contentStyle={{
              background: "#0b1218",
              border: "1px solid #1d3541",
              borderRadius: 8,
              color: "#e9f4f7"
            }}
          />
          <Bar dataKey="allowed" fill="#36e39b" radius={[4, 4, 0, 0]} />
          <Bar dataKey="approval" fill="#f6b84a" radius={[4, 4, 0, 0]} />
          <Bar dataKey="blocked" fill="#ff5b6d" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
