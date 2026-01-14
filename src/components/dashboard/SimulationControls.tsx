import { Play, Pause, Zap, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SimulationControlsProps {
  isSimulating: boolean;
  onStart: () => void;
  onStop: () => void;
  onSingleEvent: () => void;
  onRefresh: () => void;
}

export const SimulationControls = ({
  isSimulating,
  onStart,
  onStop,
  onSingleEvent,
  onRefresh,
}: SimulationControlsProps) => {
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
          Simülasyonu Durdur
        </Button>
      ) : (
        <Button
          size="sm"
          onClick={onStart}
          className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Play className="h-4 w-4" />
          Simülasyon Başlat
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
