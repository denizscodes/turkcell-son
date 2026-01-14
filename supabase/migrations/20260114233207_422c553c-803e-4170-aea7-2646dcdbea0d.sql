-- Create events table for storing service events
CREATE TABLE public.events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL,
  service TEXT NOT NULL,
  event_type TEXT NOT NULL,
  value NUMERIC NOT NULL,
  unit TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create user_states table for tracking user metrics
CREATE TABLE public.user_states (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  internet_today_gb NUMERIC NOT NULL DEFAULT 0,
  spend_today_try NUMERIC NOT NULL DEFAULT 0,
  content_minutes_today NUMERIC NOT NULL DEFAULT 0,
  risk_level TEXT NOT NULL DEFAULT 'LOW',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create rules table for the decision engine
CREATE TABLE public.rules (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  rule_id TEXT NOT NULL UNIQUE,
  condition TEXT NOT NULL,
  action TEXT NOT NULL,
  priority INTEGER NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create decisions table for audit logging
CREATE TABLE public.decisions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  decision_id TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL,
  triggered_rules TEXT NOT NULL,
  selected_action TEXT NOT NULL,
  suppressed_actions TEXT,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create actions table for sent notifications
CREATE TABLE public.actions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  action_id TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL,
  action_type TEXT NOT NULL,
  message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on all tables (public read for dashboard)
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.actions ENABLE ROW LEVEL SECURITY;

-- Create public read policies (dashboard is public for demo)
CREATE POLICY "Allow public read access to events" ON public.events FOR SELECT USING (true);
CREATE POLICY "Allow public read access to user_states" ON public.user_states FOR SELECT USING (true);
CREATE POLICY "Allow public read access to rules" ON public.rules FOR SELECT USING (true);
CREATE POLICY "Allow public read access to decisions" ON public.decisions FOR SELECT USING (true);
CREATE POLICY "Allow public read access to actions" ON public.actions FOR SELECT USING (true);

-- Create service role insert policies for edge functions
CREATE POLICY "Allow service role insert events" ON public.events FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow service role insert user_states" ON public.user_states FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow service role update user_states" ON public.user_states FOR UPDATE USING (true);
CREATE POLICY "Allow service role insert rules" ON public.rules FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow service role insert decisions" ON public.decisions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow service role insert actions" ON public.actions FOR INSERT WITH CHECK (true);

-- Enable realtime for events table
ALTER PUBLICATION supabase_realtime ADD TABLE public.events;
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_states;
ALTER PUBLICATION supabase_realtime ADD TABLE public.decisions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.actions;

-- Insert initial user states
INSERT INTO public.user_states (user_id, name, city, internet_today_gb, spend_today_try, content_minutes_today, risk_level) VALUES
  ('U1', 'Ayşe', 'Istanbul', 15.5, 140.0, 125.0, 'HIGH'),
  ('U2', 'Ali', 'Ankara', 7.2, 380.0, 90.0, 'HIGH'),
  ('U3', 'Deniz', 'Izmir', 5.0, 0.0, 310.0, 'HIGH'),
  ('U4', 'Mert', 'Bursa', 9.8, 90.0, 45.0, 'LOW'),
  ('U5', 'Ece', 'Antalya', 17.3, 420.0, 40.0, 'HIGH');

-- Insert rules
INSERT INTO public.rules (rule_id, condition, action, priority) VALUES
  ('R-01', 'internet_today_gb > 15', 'DATA_USAGE_WARNING', 3),
  ('R-02', 'spend_today_try > 300', 'SPEND_ALERT', 2),
  ('R-03', 'content_minutes_today > 240', 'CONTENT_COOLDOWN_SUGGESTION', 4),
  ('R-04', 'internet_today_gb > 15 && spend_today_try > 300', 'CRITICAL_ALERT', 1),
  ('R-05', 'internet_today_gb BETWEEN 10 AND 15', 'DATA_USAGE_NUDGE', 6),
  ('R-06', 'spend_today_try BETWEEN 200 AND 300', 'SPEND_NUDGE', 5);