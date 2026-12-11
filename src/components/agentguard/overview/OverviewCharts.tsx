import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { REQUESTS_OVER_TIME_SERIES } from '@/data/agentguard-data';

const requestsChartConfig = {
  allowed: {
    label: 'Allowed',
    color: '#22d3ee',
  },
  approvalRequired: {
    label: 'Approval Required',
    color: '#f59e0b',
  },
  blocked: {
    label: 'Blocked',
    color: '#ef4444',
  },
} satisfies ChartConfig;

const actionCategoryData = [
  { category: 'Doc Read', allowed: 612, approvalRequired: 18, blocked: 4 },
  { category: 'Data Export', allowed: 124, approvalRequired: 31, blocked: 9 },
  { category: 'Infra Exec', allowed: 86, approvalRequired: 22, blocked: 6 },
  { category: 'External API', allowed: 294, approvalRequired: 19, blocked: 5 },
  { category: 'IAM / Admin', allowed: 14, approvalRequired: 5, blocked: 3 },
];

const actionChartConfig = {
  allowed: {
    label: 'Allowed',
    color: '#10b981',
  },
  approvalRequired: {
    label: 'Approval Required',
    color: '#f59e0b',
  },
  blocked: {
    label: 'Blocked',
    color: '#ef4444',
  },
} satisfies ChartConfig;

export function RequestsOverTimeChart() {
  const [range, setRange] = useState<'24 Hours' | '7 Days' | '30 Days'>('24 Hours');
  const data = REQUESTS_OVER_TIME_SERIES[range];

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="border-b border-border pb-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Activity className="size-4 text-cyan-400" />
              Agent Requests Over Time
            </CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Policy-inspected agent invocations across allowed, gated, and blocked traffic
            </CardDescription>
          </div>
          <Select
            value={range}
            onValueChange={(v) => v && setRange(v as '24 Hours' | '7 Days' | '30 Days')}
          >
            <SelectTrigger className="h-8 w-fit text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24 Hours" className="text-xs">
                Last 24 Hours
              </SelectItem>
              <SelectItem value="7 Days" className="text-xs">
                Last 7 Days
              </SelectItem>
              <SelectItem value="30 Days" className="text-xs">
                Last 30 Days
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent className="p-4 flex-1">
        <ChartContainer config={requestsChartConfig} className="h-[250px]! w-full">
          <AreaChart data={data} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="fillAllowed" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="fillBlocked" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={6}
              tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Area
              type="monotone"
              dataKey="allowed"
              stroke="#22d3ee"
              strokeWidth={2}
              fill="url(#fillAllowed)"
            />
            <Area
              type="monotone"
              dataKey="approvalRequired"
              stroke="#f59e0b"
              strokeWidth={1.75}
              fill="transparent"
            />
            <Area
              type="monotone"
              dataKey="blocked"
              stroke="#ef4444"
              strokeWidth={1.75}
              fill="url(#fillBlocked)"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

export function DecisionsBreakdownChart() {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="border-b border-border pb-3">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <ShieldCheck className="size-4 text-emerald-400" />
          Allowed vs Blocked vs Approval-Required
        </CardTitle>
        <CardDescription className="text-xs mt-0.5">
          Action decision distribution segmented by operation category
        </CardDescription>
      </CardHeader>

      <CardContent className="p-4 flex-1">
        <ChartContainer config={actionChartConfig} className="h-[250px]! w-full">
          <BarChart data={actionCategoryData} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              dataKey="category"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={6}
              tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="allowed" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
            <Bar dataKey="approvalRequired" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} />
            <Bar dataKey="blocked" stackId="a" fill="#ef4444" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
