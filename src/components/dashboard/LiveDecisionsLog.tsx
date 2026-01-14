import { GitBranch, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Database } from '@/integrations/supabase/types';

type Decision = Database['public']['Tables']['decisions']['Row'];

interface LiveDecisionsLogProps {
  decisions: Decision[];
  loading?: boolean;
}

const formatTimestamp = (timestamp: string): string => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
};

const formatDate = (timestamp: string): string => {
  const date = new Date(timestamp);
  return date.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' });
};

export const LiveDecisionsLog = ({ decisions, loading }: LiveDecisionsLogProps) => {
  const getActionBadgeVariant = (action: string) => {
    if (action.includes('CRITICAL')) return 'destructive';
    if (action.includes('WARNING') || action.includes('ALERT')) return 'warning';
    return 'default';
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
          <GitBranch className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Decision Log</h2>
          <span className="h-2 w-2 rounded-full bg-success pulse-live" />
        </div>
        <span className="text-xs text-muted-foreground">{decisions.length} decisions</span>
      </div>
      
      <div className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar">
        {decisions.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            Henüz karar yok
          </div>
        ) : (
          decisions.map((decision) => {
            const triggeredRules = decision.triggered_rules?.split('|').filter(Boolean) || [];
            const suppressedActions = decision.suppressed_actions?.split('|').filter(Boolean) || [];
            
            return (
              <div 
                key={decision.id}
                className={cn(
                  "p-4 rounded-lg border transition-all animate-fade-in",
                  decision.selected_action.includes('CRITICAL') 
                    ? "bg-destructive/5 border-destructive/30 animate-pulse-glow" 
                    : "bg-muted/30 border-border/50"
                )}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-sm font-semibold text-primary">
                        {decision.user_id.charAt(1)}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{decision.user_id}</p>
                      <p className="text-xs text-muted-foreground font-mono">{decision.decision_id}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-mono text-muted-foreground">
                      {formatTimestamp(decision.timestamp)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(decision.timestamp)}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 mb-3 flex-wrap">
                  <span className="text-xs text-muted-foreground">Triggered:</span>
                  {triggeredRules.map((rule) => (
                    <Badge key={rule} variant="outline" className="text-xs font-mono">
                      {rule}
                    </Badge>
                  ))}
                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  <Badge 
                    variant={getActionBadgeVariant(decision.selected_action) as any}
                    className={cn(
                      "text-xs font-medium",
                      decision.selected_action.includes('WARNING') && "bg-warning text-warning-foreground"
                    )}
                  >
                    {decision.selected_action}
                  </Badge>
                </div>
                
                {suppressedActions.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-muted-foreground">Suppressed:</span>
                    {suppressedActions.map((action) => (
                      <Badge 
                        key={action} 
                        variant="outline" 
                        className="text-xs opacity-50 line-through"
                      >
                        {action}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
