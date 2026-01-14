import { Activity } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Database } from '@/integrations/supabase/types';

type Event = Database['public']['Tables']['events']['Row'];

interface LiveEventsFeedProps {
  events: Event[];
  loading?: boolean;
}

const getServiceIcon = (service: string): string => {
  const icons: Record<string, string> = {
    'Superonline': '🌐',
    'TV+': '📺',
    'Paycell': '💳',
    'Fizy': '🎵',
    'Game+': '🎮',
  };
  return icons[service] || '📡';
};

const formatTimestamp = (timestamp: string): string => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
};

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

export const LiveEventsFeed = ({ events, loading }: LiveEventsFeedProps) => {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Live Events</h2>
          <span className="h-2 w-2 rounded-full bg-success pulse-live" />
        </div>
        <span className="text-xs text-muted-foreground">{events.length} events</span>
      </div>
      
      <ScrollArea className="h-[400px] pr-4 custom-scrollbar">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
          </div>
        ) : events.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            Henüz event yok. Simülasyonu başlatın!
          </div>
        ) : (
          <div className="space-y-3">
            {events.map((event, index) => (
              <div 
                key={event.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors animate-fade-in"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <div className="text-2xl">{getServiceIcon(event.service)}</div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-foreground">{event.user_id}</span>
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
                  <p className="text-xs text-muted-foreground font-mono truncate max-w-[100px]">
                    {event.event_id}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
};
