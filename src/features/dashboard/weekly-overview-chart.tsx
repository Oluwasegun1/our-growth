"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { WeeklyOverviewPoint } from "@/types/domain";

interface WeeklyOverviewChartProps {
  data: readonly WeeklyOverviewPoint[];
}

export function WeeklyOverviewChart({ data }: WeeklyOverviewChartProps) {
  const totalPlanned = data.reduce((sum, item) => sum + item.planned, 0);
  const totalCompleted = data.reduce((sum, item) => sum + item.completed, 0);
  const completionRate =
    totalPlanned > 0 ? Math.round((totalCompleted / totalPlanned) * 100) : 0;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <CardTitle>Weekly rhythm</CardTitle>
            <p className="mt-0.5 text-sm text-muted-ink">
              {totalCompleted} of {totalPlanned} planned commitments kept (
              {completionRate}%)
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-ink">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-2.5 rounded-xs bg-surface-subtle border border-line"
              />
              Planned
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-2.5 rounded-xs bg-done"
              />
              Completed
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div
          className="h-52 w-full"
          role="img"
          aria-label={`Weekly rhythm chart showing ${totalCompleted} completed out of ${totalPlanned} planned commitments`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[...data]}
              margin={{ top: 12, right: 8, left: -24, bottom: 0 }}
              barGap={4}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="var(--line)"
              />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted-ink)", fontSize: 12 }}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted-ink)", fontSize: 12 }}
              />
              <Tooltip
                cursor={{ fill: "var(--surface-subtle)", opacity: 0.6 }}
                contentStyle={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--line)",
                  borderRadius: "8px",
                  color: "var(--ink)",
                  fontSize: "12px",
                }}
                labelStyle={{ color: "var(--ink)", fontWeight: 600 }}
              />
              <Bar
                dataKey="planned"
                name="Planned"
                fill="var(--line)"
                radius={[4, 4, 0, 0]}
                maxBarSize={18}
              />
              <Bar
                dataKey="completed"
                name="Completed"
                fill="var(--done)"
                radius={[4, 4, 0, 0]}
                maxBarSize={18}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
