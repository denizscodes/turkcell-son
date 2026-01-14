import { Users, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import type { Database } from '@/integrations/supabase/types';

type UserState = Database['public']['Tables']['user_states']['Row'];

interface LiveUserStateTableProps {
  userStates: UserState[];
  loading?: boolean;
}

export const LiveUserStateTable = ({ userStates, loading }: LiveUserStateTableProps) => {
  const getRiskBadge = (riskLevel: string) => {
    switch (riskLevel) {
      case 'HIGH':
        return (
          <Badge className="risk-high text-xs font-medium">
            <AlertTriangle className="h-3 w-3 mr-1" />
            High Risk
          </Badge>
        );
      case 'LOW':
        return (
          <Badge className="risk-low text-xs font-medium">
            <CheckCircle className="h-3 w-3 mr-1" />
            Low Risk
          </Badge>
        );
      default:
        return (
          <Badge className="risk-medium text-xs font-medium">
            <TrendingUp className="h-3 w-3 mr-1" />
            Medium
          </Badge>
        );
    }
  };

  const getUsageProgress = (value: number, max: number) => {
    return Math.min((value / max) * 100, 100);
  };

  if (loading) {
    return (
      <div className="rounded-xl border bg-card p-5">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">User States</h2>
          <span className="h-2 w-2 rounded-full bg-success pulse-live" />
        </div>
        <span className="text-xs text-muted-foreground">{userStates.length} active users</span>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">User</th>
              <th className="text-left py-3 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">Internet (GB)</th>
              <th className="text-left py-3 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">Spend (TRY)</th>
              <th className="text-left py-3 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">Content (min)</th>
              <th className="text-right py-3 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">Risk</th>
            </tr>
          </thead>
          <tbody>
            {userStates.map((state) => (
              <tr 
                key={state.user_id} 
                className="border-b border-border/50 hover:bg-muted/30 transition-colors"
              >
                <td className="py-4 px-2">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-sm font-semibold text-primary">
                        {state.name?.charAt(0) || '?'}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{state.name}</p>
                      <p className="text-xs text-muted-foreground">{state.city}</p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-2">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-mono font-medium">{Number(state.internet_today_gb).toFixed(1)}</span>
                      <span className="text-xs text-muted-foreground">/ 20 GB</span>
                    </div>
                    <Progress 
                      value={getUsageProgress(Number(state.internet_today_gb), 20)} 
                      className={cn(
                        "h-1.5",
                        Number(state.internet_today_gb) > 15 ? "[&>div]:bg-destructive" : "[&>div]:bg-primary"
                      )}
                    />
                  </div>
                </td>
                <td className="py-4 px-2">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-mono font-medium">₺{Number(state.spend_today_try).toFixed(0)}</span>
                      <span className="text-xs text-muted-foreground">/ ₺500</span>
                    </div>
                    <Progress 
                      value={getUsageProgress(Number(state.spend_today_try), 500)} 
                      className={cn(
                        "h-1.5",
                        Number(state.spend_today_try) > 300 ? "[&>div]:bg-warning" : "[&>div]:bg-accent"
                      )}
                    />
                  </div>
                </td>
                <td className="py-4 px-2">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-mono font-medium">{Number(state.content_minutes_today).toFixed(0)}</span>
                      <span className="text-xs text-muted-foreground">/ 300 min</span>
                    </div>
                    <Progress 
                      value={getUsageProgress(Number(state.content_minutes_today), 300)} 
                      className={cn(
                        "h-1.5",
                        Number(state.content_minutes_today) > 240 ? "[&>div]:bg-warning" : "[&>div]:bg-success"
                      )}
                    />
                  </div>
                </td>
                <td className="py-4 px-2 text-right">
                  {getRiskBadge(state.risk_level)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
