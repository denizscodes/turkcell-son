import { useMemo } from 'react';
import { BarChart3, PieChart, TrendingUp, Activity } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPie,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Database } from '@/integrations/supabase/types';

type Event = Database['public']['Tables']['events']['Row'];
type Action = Database['public']['Tables']['actions']['Row'];
type UserState = Database['public']['Tables']['user_states']['Row'];

interface AnalyticsChartsProps {
  events: Event[];
  actions: Action[];
  userStates: UserState[];
}

const COLORS = {
  primary: 'hsl(48, 100%, 50%)',
  accent: 'hsl(201, 96%, 45%)',
  success: 'hsl(142, 71%, 45%)',
  warning: 'hsl(38, 92%, 50%)',
  destructive: 'hsl(0, 72%, 51%)',
  muted: 'hsl(215, 20%, 65%)',
};

const PIE_COLORS = [COLORS.primary, COLORS.accent, COLORS.success, COLORS.warning, COLORS.destructive];

export const AnalyticsCharts = ({ events, actions, userStates }: AnalyticsChartsProps) => {
  // Event distribution by service
  const eventsByService = useMemo(() => {
    const counts: Record<string, number> = {};
    events.forEach((e) => {
      counts[e.service] = (counts[e.service] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [events]);

  // Action distribution by type
  const actionsByType = useMemo(() => {
    const counts: Record<string, number> = {};
    actions.forEach((a) => {
      counts[a.action_type] = (counts[a.action_type] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name: name.replace(/_/g, ' '), value }));
  }, [actions]);

  // User usage data
  const userUsageData = useMemo(() => {
    return userStates.map((u) => ({
      name: u.name,
      internet: Number(u.internet_today_gb),
      spend: Number(u.spend_today_try) / 10, // Scale for chart
      content: Number(u.content_minutes_today) / 10, // Scale for chart
    }));
  }, [userStates]);

  // Risk distribution
  const riskDistribution = useMemo(() => {
    const counts = { HIGH: 0, LOW: 0, MEDIUM: 0 };
    userStates.forEach((u) => {
      const level = u.risk_level as keyof typeof counts;
      if (counts[level] !== undefined) counts[level]++;
    });
    return [
      { name: 'Yüksek Risk', value: counts.HIGH, color: COLORS.destructive },
      { name: 'Düşük Risk', value: counts.LOW, color: COLORS.success },
      { name: 'Orta Risk', value: counts.MEDIUM, color: COLORS.warning },
    ].filter((d) => d.value > 0);
  }, [userStates]);

  // Event timeline (last 10 events)
  const eventTimeline = useMemo(() => {
    return events.slice(0, 10).reverse().map((e, i) => ({
      time: new Date(e.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
      value: Number(e.value),
      service: e.service,
    }));
  }, [events]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="text-sm font-medium text-foreground">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value.toFixed(1)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Analytics</h2>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-4">
          <TabsTrigger value="overview" className="text-xs">Genel</TabsTrigger>
          <TabsTrigger value="users" className="text-xs">Kullanıcılar</TabsTrigger>
          <TabsTrigger value="actions" className="text-xs">Aksiyonlar</TabsTrigger>
          <TabsTrigger value="timeline" className="text-xs">Zaman</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* Events by Service */}
            <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
              <h3 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Servise Göre Eventler
              </h3>
              <div className="h-[180px]">
                {eventsByService.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPie>
                      <Pie
                        data={eventsByService}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={70}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {eventsByService.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                    </RechartsPie>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                    Henüz event yok
                  </div>
                )}
              </div>
            </div>

            {/* Risk Distribution */}
            <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
              <h3 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                <PieChart className="h-4 w-4" />
                Risk Dağılımı
              </h3>
              <div className="h-[180px]">
                {riskDistribution.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPie>
                      <Pie
                        data={riskDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={70}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {riskDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                    </RechartsPie>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                    Veri yok
                  </div>
                )}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users">
          <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">
              Kullanıcı Kullanım Karşılaştırması
            </h3>
            <div className="h-[280px]">
              {userUsageData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={userUsageData} barCategoryGap="20%">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 47%, 18%)" />
                    <XAxis dataKey="name" stroke="hsl(215, 20%, 65%)" fontSize={12} />
                    <YAxis stroke="hsl(215, 20%, 65%)" fontSize={12} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="internet" name="İnternet (GB)" fill={COLORS.accent} radius={[4, 4, 0, 0]} />
                    <Bar dataKey="spend" name="Harcama (₺/10)" fill={COLORS.primary} radius={[4, 4, 0, 0]} />
                    <Bar dataKey="content" name="İçerik (dk/10)" fill={COLORS.success} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                  Kullanıcı verisi yok
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Actions Tab */}
        <TabsContent value="actions">
          <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">
              Aksiyon Türlerine Göre Dağılım
            </h3>
            <div className="h-[280px]">
              {actionsByType.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={actionsByType} layout="vertical" barCategoryGap="15%">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 47%, 18%)" />
                    <XAxis type="number" stroke="hsl(215, 20%, 65%)" fontSize={12} />
                    <YAxis dataKey="name" type="category" stroke="hsl(215, 20%, 65%)" fontSize={10} width={120} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="value" name="Adet" fill={COLORS.warning} radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                  Henüz aksiyon yok
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Timeline Tab */}
        <TabsContent value="timeline">
          <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
            <h3 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Event Değerleri Zaman Çizelgesi
            </h3>
            <div className="h-[280px]">
              {eventTimeline.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={eventTimeline}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 47%, 18%)" />
                    <XAxis dataKey="time" stroke="hsl(215, 20%, 65%)" fontSize={12} />
                    <YAxis stroke="hsl(215, 20%, 65%)" fontSize={12} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="value"
                      name="Değer"
                      stroke={COLORS.accent}
                      fill={COLORS.accent}
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                  Henüz event yok
                </div>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
