import { useState } from 'react';
import { Play, Pause, Zap, RefreshCw, Trash2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { toast } from 'sonner';

interface SimulationControlsProps {
  isSimulating: boolean;
  onStart: () => void;
  onStop: () => void;
  onSingleEvent: () => void;
  onRefresh: () => void;
  onClearEvents: () => void;
  onBulkEvents: (count: number) => void;
}

export const SimulationControls = ({
  isSimulating,
  onStart,
  onStop,
  onSingleEvent,
  onRefresh,
  onClearEvents,
  onBulkEvents,
}: SimulationControlsProps) => {
  const [bulkCount, setBulkCount] = useState(10);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);

  const handleBulkSubmit = () => {
    if (bulkCount < 1 || bulkCount > 100) {
      toast.error('1-100 arası bir sayı girin');
      return;
    }
    onBulkEvents(bulkCount);
    setIsPopoverOpen(false);
  };

  return (
    <div className="flex items-center gap-2">
      {isSimulating ? (
        <Button
          variant="secondary"
          size="sm"
          onClick={onStop}
          className="gap-2"
        >
          <Pause className="h-4 w-4" />
          Durdur
        </Button>
      ) : (
        <Button
          size="sm"
          onClick={onStart}
          className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Play className="h-4 w-4" />
          Başlat
        </Button>
      )}
      
      <Button
        variant="outline"
        size="sm"
        onClick={onSingleEvent}
        className="gap-2"
        disabled={isSimulating}
      >
        <Zap className="h-4 w-4" />
        Tek Event
      </Button>

      <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            disabled={isSimulating}
          >
            <Plus className="h-4 w-4" />
            Çoklu
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64" align="end">
          <div className="space-y-3">
            <p className="text-sm font-medium">Kaç event eklensin?</p>
            <Input
              type="number"
              min={1}
              max={100}
              value={bulkCount}
              onChange={(e) => setBulkCount(parseInt(e.target.value) || 10)}
              placeholder="Event sayısı"
            />
            <Button size="sm" onClick={handleBulkSubmit} className="w-full">
              {bulkCount} Event Ekle
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      <Button
        variant="outline"
        size="sm"
        onClick={onClearEvents}
        className="gap-2 text-destructive hover:text-destructive"
        disabled={isSimulating}
      >
        <Trash2 className="h-4 w-4" />
        Temizle
      </Button>
      
      <Button
        variant="ghost"
        size="icon"
        onClick={onRefresh}
        className="h-8 w-8"
      >
        <RefreshCw className="h-4 w-4" />
      </Button>
    </div>
  );
};
