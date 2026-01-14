import { Code2, ArrowUpDown } from 'lucide-react';
import { rules } from '@/data/mockData';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export const RulesPanel = () => {
  const sortedRules = [...rules].sort((a, b) => a.priority - b.priority);

  const getPriorityColor = (priority: number) => {
    if (priority === 1) return 'bg-destructive/20 text-destructive border-destructive/30';
    if (priority <= 3) return 'bg-warning/20 text-warning border-warning/30';
    return 'bg-muted text-muted-foreground border-border';
  };

  const getActionBadge = (action: string) => {
    if (action.includes('CRITICAL')) {
      return <Badge variant="destructive" className="text-xs">{action}</Badge>;
    }
    if (action.includes('WARNING') || action.includes('ALERT')) {
      return <Badge className="bg-warning text-warning-foreground text-xs">{action}</Badge>;
    }
    return <Badge variant="secondary" className="text-xs">{action}</Badge>;
  };

  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Code2 className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Rule Engine</h2>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <ArrowUpDown className="h-3 w-3" />
          By Priority
        </div>
      </div>
      
      <div className="space-y-3">
        {sortedRules.map((rule) => (
          <div 
            key={rule.rule_id}
            className="p-4 rounded-lg bg-muted/30 border border-border/50 hover:border-primary/30 transition-all"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-semibold text-primary">
                  {rule.rule_id}
                </span>
                <Badge 
                  variant="outline" 
                  className={cn("text-xs border", getPriorityColor(rule.priority))}
                >
                  P{rule.priority}
                </Badge>
              </div>
              {getActionBadge(rule.action)}
            </div>
            
            <code className="block text-xs font-mono text-muted-foreground bg-background/50 rounded px-2 py-1.5 overflow-x-auto">
              {rule.condition}
            </code>
          </div>
        ))}
      </div>
    </div>
  );
};
