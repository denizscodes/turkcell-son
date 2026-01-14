import { Bell, AlertTriangle, TrendingUp, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Database } from '@/integrations/supabase/types';

type Action = Database['public']['Tables']['actions']['Row'];

interface LiveActionsOverviewProps {
  actions: Action[];
  loading?: boolean;
}

const formatTimestamp = (timestamp: string): string => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
};

export const LiveActionsOverview = ({ actions, loading }: LiveActionsOverviewProps) => {
  const getActionIcon = (actionType: string) => {
    if (actionType.includes('CRITICAL')) return AlertTriangle;
    if (actionType.includes('WARNING') || actionType.includes('ALERT')) return Bell;
    return TrendingUp;
  };

  const getActionStyles = (actionType: string) => {
    if (actionType.includes('CRITICAL')) {
      return {
        container: 'bg-destructive/10 border-destructive/30',
        icon: 'bg-destructive/20 text-destructive',
        badge: 'bg-destructive text-destructive-foreground',
      };
    }
    if (actionType.includes('WARNING') || actionType.includes('ALERT')) {
      return {
        container: 'bg-warning/10 border-warning/30',
        icon: 'bg-warning/20 text-warning',
        badge: 'bg-warning text-warning-foreground',
      };
    }
    return {
      container: 'bg-success/10 border-success/30',
      icon: 'bg-success/20 text-success',
      badge: 'bg-success text-success-foreground',
    };
  };

  // Action type counts
  const actionCounts = actions.reduce((acc, action) => {
    acc[action.action_type] = (acc[action.action_type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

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
          <Bell className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Sent Actions</h2>
          <span className="h-2 w-2 rounded-full bg-success pulse-live" />
        </div>
        <span className="text-xs text-muted-foreground">{actions.length} today</span>
      </div>

      {/* Action Type Summary */}
      {Object.keys(actionCounts).length > 0 && (
        <div className="grid grid-cols-2 gap-2 mb-4">
          {Object.entries(actionCounts).slice(0, 4).map(([type, count]) => {
            const styles = getActionStyles(type);
            return (
              <div 
                key={type}
                className={cn(
                  "rounded-lg border p-2 text-center",
                  styles.container
                )}
              >
                <p className="text-xl font-bold">{count}</p>
                <p className="text-xs text-muted-foreground truncate" title={type}>
                  {type.replace(/_/g, ' ')}
                </p>
              </div>
            );
          })}
        </div>
      )}
      
      {/* Action List */}
      <div className="space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar">
        {actions.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            Henüz aksiyon yok
          </div>
        ) : (
          actions.map((action) => {
            const Icon = getActionIcon(action.action_type);
            const styles = getActionStyles(action.action_type);
            
            return (
              <div 
                key={action.id}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg border transition-all hover:scale-[1.01] animate-fade-in",
                  styles.container
                )}
              >
                <div className={cn("p-2 rounded-lg", styles.icon)}>
                  <Icon className="h-4 w-4" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-medium text-foreground text-sm">
                      {action.user_id}
                    </span>
                  </div>
                  <Badge className={cn("text-xs", styles.badge)}>
                    {action.action_type.replace(/_/g, ' ')}
                  </Badge>
                </div>
                
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {formatTimestamp(action.created_at)}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
