import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { cn } from "~/lib/utils";

export type StatItem = {
  title: string;
  value: string;
  change?: {
    value: string;
    trend: "up" | "down";
  };
  caption?: string;
};

type Props = {
  stats: StatItem[];
};

export function StatsOverview({ stats }: Props) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const trendIcon =
          stat.change?.trend === "up" ? (
            <ArrowUpRight className="h-4 w-4 text-emerald-600" />
          ) : stat.change?.trend === "down" ? (
            <ArrowDownRight className="h-4 w-4 text-rose-600" />
          ) : null;

        return (
          <Card key={stat.title} className="border shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {stat.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="text-2xl font-semibold text-slate-900">{stat.value}</div>
                {trendIcon}
                {stat.change?.value && (
                  <span
                    className={cn(
                      "text-xs font-medium",
                      stat.change.trend === "up" ? "text-emerald-600" : "text-rose-600",
                    )}
                  >
                    {stat.change.value}
                  </span>
                )}
              </div>
              {stat.caption && <p className="text-xs text-slate-500">{stat.caption}</p>}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
