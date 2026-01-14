import { Activity } from 'lucide-react';
import { events, getUserById, getServiceIcon, formatTimestamp } from '@/data/mockData';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

export const EventsFeed = () => {
  const sortedEvents = [...events].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const getEventTypeBadge = (eventType: string) => {
    switch (eventType) {
      case 'USAGE':
        return <Badge variant="secondary" className="text-xs">Usage</Badge>;
      case 'PAYMENT':
        return <Badge className="bg-accent text-accent-foreground text-xs">Payment</Badge>;
      case 'CONTENT_CONSUMPTION':
        return <Badge variant="outline" className="text-xs">Content</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">{eventType}</Badge>;
    }
  };

  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Live Events</h2>
        </div>
        <span className="text-xs text-muted-foreground">{events.length} today</span>
      </div>
      
      <ScrollArea className="h-[400px] pr-4 custom-scrollbar">
        <div className="space-y-3">
          {sortedEvents.map((event, index) => {
            const user = getUserById(event.user_id);
            return (
              <div 
                key={event.event_id}
                className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors data-row"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="text-2xl">{getServiceIcon(event.service)}</div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-foreground">{user?.name || event.user_id}</span>
                    {getEventTypeBadge(event.event_type)}
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {event.service} • {event.value} {event.unit}
                  </p>
                </div>
                
                <div className="text-right">
                  <p className="text-sm font-mono text-muted-foreground">
                    {formatTimestamp(event.timestamp)}
                  </p>
                  <p className="text-xs text-muted-foreground font-mono">
                    {event.event_id}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
};
