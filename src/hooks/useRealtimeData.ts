import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Database } from '@/integrations/supabase/types';

type Event = Database['public']['Tables']['events']['Row'];
type UserState = Database['public']['Tables']['user_states']['Row'];
type Rule = Database['public']['Tables']['rules']['Row'];
type Decision = Database['public']['Tables']['decisions']['Row'];
type Action = Database['public']['Tables']['actions']['Row'];

export const useRealtimeData = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [userStates, setUserStates] = useState<UserState[]>([]);
  const [rules, setRules] = useState<Rule[]>([]);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [actions, setActions] = useState<Action[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationInterval, setSimulationInterval] = useState<NodeJS.Timeout | null>(null);

  // Fetch initial data
  const fetchData = useCallback(async () => {
    setLoading(true);
    
    const [eventsRes, statesRes, rulesRes, decisionsRes, actionsRes] = await Promise.all([
      supabase.from('events').select('*').order('timestamp', { ascending: false }).limit(50),
      supabase.from('user_states').select('*').order('user_id'),
      supabase.from('rules').select('*').order('priority'),
      supabase.from('decisions').select('*').order('timestamp', { ascending: false }).limit(20),
      supabase.from('actions').select('*').order('created_at', { ascending: false }).limit(20),
    ]);

    if (eventsRes.data) setEvents(eventsRes.data);
    if (statesRes.data) setUserStates(statesRes.data);
    if (rulesRes.data) setRules(rulesRes.data);
    if (decisionsRes.data) setDecisions(decisionsRes.data);
    if (actionsRes.data) setActions(actionsRes.data);

    setLoading(false);
  }, []);

  // Simulate a single event
  const simulateEvent = useCallback(async () => {
    try {
      const { data, error } = await supabase.functions.invoke('simulate-events');
      if (error) {
        console.error('Simulation error:', error);
      } else {
        console.log('Event simulated:', data);
      }
    } catch (err) {
      console.error('Failed to simulate event:', err);
    }
  }, []);

  // Simulate multiple events
  const simulateBulkEvents = useCallback(async (count: number) => {
    toast.info(`${count} event oluşturuluyor...`);
    
    for (let i = 0; i < count; i++) {
      await simulateEvent();
      // Small delay to avoid overwhelming the server
      if (i < count - 1) {
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    }
    
    toast.success(`${count} event oluşturuldu`);
  }, [simulateEvent]);

  // Clear all events, decisions, and actions
  const clearAllEvents = useCallback(async () => {
    try {
      // Delete in order due to potential dependencies
      await supabase.from('actions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('decisions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('events').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      
      // Reset user states to initial values
      const resetPromises = userStates.map(user => 
        supabase.from('user_states').update({
          internet_today_gb: 0,
          spend_today_try: 0,
          content_minutes_today: 0,
          risk_level: 'LOW',
        }).eq('user_id', user.user_id)
      );
      
      await Promise.all(resetPromises);
      
      // Clear local state
      setEvents([]);
      setDecisions([]);
      setActions([]);
      
      toast.success('Tüm veriler temizlendi');
      fetchData();
    } catch (err) {
      console.error('Clear failed:', err);
      toast.error('Veriler temizlenemedi');
    }
  }, [userStates, fetchData]);

  // Start continuous simulation
  const startSimulation = useCallback(() => {
    if (simulationInterval) return;
    
    setIsSimulating(true);
    simulateEvent(); // Immediate first event
    
    const interval = setInterval(() => {
      simulateEvent();
    }, 3000); // Generate event every 3 seconds
    
    setSimulationInterval(interval);
  }, [simulateEvent, simulationInterval]);

  // Stop simulation
  const stopSimulation = useCallback(() => {
    if (simulationInterval) {
      clearInterval(simulationInterval);
      setSimulationInterval(null);
    }
    setIsSimulating(false);
  }, [simulationInterval]);

  // Set up realtime subscriptions
  useEffect(() => {
    fetchData();

    // Subscribe to realtime updates
    const eventsChannel = supabase
      .channel('events-changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'events' },
        (payload) => {
          console.log('New event:', payload.new);
          setEvents((prev) => [payload.new as Event, ...prev].slice(0, 50));
        }
      )
      .subscribe();

    const statesChannel = supabase
      .channel('states-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'user_states' },
        (payload) => {
          console.log('State update:', payload.new);
          setUserStates((prev) => {
            const updated = payload.new as UserState;
            return prev.map((s) => (s.user_id === updated.user_id ? updated : s));
          });
        }
      )
      .subscribe();

    const decisionsChannel = supabase
      .channel('decisions-changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'decisions' },
        (payload) => {
          console.log('New decision:', payload.new);
          setDecisions((prev) => [payload.new as Decision, ...prev].slice(0, 20));
        }
      )
      .subscribe();

    const actionsChannel = supabase
      .channel('actions-changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'actions' },
        (payload) => {
          console.log('New action:', payload.new);
          setActions((prev) => [payload.new as Action, ...prev].slice(0, 20));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(eventsChannel);
      supabase.removeChannel(statesChannel);
      supabase.removeChannel(decisionsChannel);
      supabase.removeChannel(actionsChannel);
    };
  }, [fetchData]);

  // Cleanup simulation on unmount
  useEffect(() => {
    return () => {
      if (simulationInterval) {
        clearInterval(simulationInterval);
      }
    };
  }, [simulationInterval]);

  return {
    events,
    userStates,
    rules,
    decisions,
    actions,
    loading,
    isSimulating,
    startSimulation,
    stopSimulation,
    simulateEvent,
    simulateBulkEvents,
    clearAllEvents,
    refetch: fetchData,
  };
};
