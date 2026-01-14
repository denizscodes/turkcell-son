// Turkcell Decision Engine Mock Data
// Based on provided CSV files

export interface User {
  user_id: string;
  name: string;
  city: string;
}

export interface UserState {
  user_id: string;
  internet_today_gb: number;
  spend_today_try: number;
  content_minutes_today: number;
  risk_level: 'HIGH' | 'LOW' | 'MEDIUM';
}

export interface Event {
  event_id: string;
  user_id: string;
  service: string;
  event_type: string;
  value: number;
  unit: string;
  timestamp: string;
}

export interface Rule {
  rule_id: string;
  condition: string;
  action: string;
  priority: number;
}

export interface Decision {
  decision_id: string;
  user_id: string;
  triggered_rules: string;
  selected_action: string;
  suppressed_actions: string;
  timestamp: string;
}

export interface Action {
  action_id: string;
  user_id: string;
  action_type: string;
  created_at: string;
}

export const users: User[] = [
  { user_id: 'U1', name: 'Ayşe', city: 'Istanbul' },
  { user_id: 'U2', name: 'Ali', city: 'Ankara' },
  { user_id: 'U3', name: 'Deniz', city: 'Izmir' },
  { user_id: 'U4', name: 'Mert', city: 'Bursa' },
  { user_id: 'U5', name: 'Ece', city: 'Antalya' },
];

export const userStates: UserState[] = [
  { user_id: 'U1', internet_today_gb: 15.5, spend_today_try: 140.0, content_minutes_today: 125.0, risk_level: 'HIGH' },
  { user_id: 'U2', internet_today_gb: 7.2, spend_today_try: 380.0, content_minutes_today: 90.0, risk_level: 'HIGH' },
  { user_id: 'U3', internet_today_gb: 5.0, spend_today_try: 0.0, content_minutes_today: 310.0, risk_level: 'HIGH' },
  { user_id: 'U4', internet_today_gb: 9.8, spend_today_try: 90.0, content_minutes_today: 45.0, risk_level: 'LOW' },
  { user_id: 'U5', internet_today_gb: 17.3, spend_today_try: 420.0, content_minutes_today: 40.0, risk_level: 'HIGH' },
];

export const events: Event[] = [
  { event_id: 'EVT-1001', user_id: 'U1', service: 'Superonline', event_type: 'USAGE', value: 6.4, unit: 'GB', timestamp: '2026-03-12T09:10:00Z' },
  { event_id: 'EVT-1002', user_id: 'U1', service: 'TV+', event_type: 'CONTENT_CONSUMPTION', value: 70.0, unit: 'MIN', timestamp: '2026-03-12T12:30:00Z' },
  { event_id: 'EVT-1003', user_id: 'U1', service: 'Superonline', event_type: 'USAGE', value: 9.1, unit: 'GB', timestamp: '2026-03-12T15:05:00Z' },
  { event_id: 'EVT-1004', user_id: 'U1', service: 'Paycell', event_type: 'PAYMENT', value: 140.0, unit: 'TRY', timestamp: '2026-03-12T16:40:00Z' },
  { event_id: 'EVT-1005', user_id: 'U1', service: 'Fizy', event_type: 'CONTENT_CONSUMPTION', value: 55.0, unit: 'MIN', timestamp: '2026-03-12T18:10:00Z' },
  { event_id: 'EVT-2001', user_id: 'U2', service: 'Paycell', event_type: 'PAYMENT', value: 220.0, unit: 'TRY', timestamp: '2026-03-12T10:15:00Z' },
  { event_id: 'EVT-2002', user_id: 'U2', service: 'Paycell', event_type: 'PAYMENT', value: 160.0, unit: 'TRY', timestamp: '2026-03-12T13:20:00Z' },
  { event_id: 'EVT-2003', user_id: 'U2', service: 'Superonline', event_type: 'USAGE', value: 7.2, unit: 'GB', timestamp: '2026-03-12T14:55:00Z' },
  { event_id: 'EVT-2004', user_id: 'U2', service: 'Game+', event_type: 'CONTENT_CONSUMPTION', value: 90.0, unit: 'MIN', timestamp: '2026-03-12T19:00:00Z' },
  { event_id: 'EVT-3001', user_id: 'U3', service: 'TV+', event_type: 'CONTENT_CONSUMPTION', value: 130.0, unit: 'MIN', timestamp: '2026-03-12T11:10:00Z' },
  { event_id: 'EVT-3002', user_id: 'U3', service: 'Fizy', event_type: 'CONTENT_CONSUMPTION', value: 95.0, unit: 'MIN', timestamp: '2026-03-12T12:05:00Z' },
  { event_id: 'EVT-3003', user_id: 'U3', service: 'Game+', event_type: 'CONTENT_CONSUMPTION', value: 85.0, unit: 'MIN', timestamp: '2026-03-12T20:30:00Z' },
  { event_id: 'EVT-3004', user_id: 'U3', service: 'Superonline', event_type: 'USAGE', value: 5.0, unit: 'GB', timestamp: '2026-03-12T21:10:00Z' },
  { event_id: 'EVT-4001', user_id: 'U4', service: 'Superonline', event_type: 'USAGE', value: 9.8, unit: 'GB', timestamp: '2026-03-12T09:40:00Z' },
  { event_id: 'EVT-4002', user_id: 'U4', service: 'Paycell', event_type: 'PAYMENT', value: 90.0, unit: 'TRY', timestamp: '2026-03-12T17:25:00Z' },
  { event_id: 'EVT-4003', user_id: 'U4', service: 'TV+', event_type: 'CONTENT_CONSUMPTION', value: 45.0, unit: 'MIN', timestamp: '2026-03-12T19:50:00Z' },
  { event_id: 'EVT-5001', user_id: 'U5', service: 'Superonline', event_type: 'USAGE', value: 8.3, unit: 'GB', timestamp: '2026-03-12T08:50:00Z' },
  { event_id: 'EVT-5002', user_id: 'U5', service: 'Paycell', event_type: 'PAYMENT', value: 260.0, unit: 'TRY', timestamp: '2026-03-12T12:45:00Z' },
  { event_id: 'EVT-5003', user_id: 'U5', service: 'Superonline', event_type: 'USAGE', value: 9.0, unit: 'GB', timestamp: '2026-03-12T17:10:00Z' },
  { event_id: 'EVT-5004', user_id: 'U5', service: 'Paycell', event_type: 'PAYMENT', value: 160.0, unit: 'TRY', timestamp: '2026-03-12T18:05:00Z' },
  { event_id: 'EVT-5005', user_id: 'U5', service: 'Fizy', event_type: 'CONTENT_CONSUMPTION', value: 40.0, unit: 'MIN', timestamp: '2026-03-12T21:40:00Z' },
];

export const rules: Rule[] = [
  { rule_id: 'R-01', condition: 'internet_today_gb > 15', action: 'DATA_USAGE_WARNING', priority: 3 },
  { rule_id: 'R-02', condition: 'spend_today_try > 300', action: 'SPEND_ALERT', priority: 2 },
  { rule_id: 'R-03', condition: 'content_minutes_today > 240', action: 'CONTENT_COOLDOWN_SUGGESTION', priority: 4 },
  { rule_id: 'R-04', condition: 'internet_today_gb > 15 && spend_today_try > 300', action: 'CRITICAL_ALERT', priority: 1 },
  { rule_id: 'R-05', condition: 'internet_today_gb BETWEEN 10 AND 15', action: 'DATA_USAGE_NUDGE', priority: 6 },
  { rule_id: 'R-06', condition: 'spend_today_try BETWEEN 200 AND 300', action: 'SPEND_NUDGE', priority: 5 },
];

export const decisions: Decision[] = [
  { decision_id: 'D-900', user_id: 'U1', triggered_rules: 'R-01', selected_action: 'DATA_USAGE_WARNING', suppressed_actions: '', timestamp: '2026-03-12T22:00:00Z' },
  { decision_id: 'D-901', user_id: 'U2', triggered_rules: 'R-02', selected_action: 'SPEND_ALERT', suppressed_actions: '', timestamp: '2026-03-12T21:56:00Z' },
  { decision_id: 'D-902', user_id: 'U3', triggered_rules: 'R-03', selected_action: 'CONTENT_COOLDOWN_SUGGESTION', suppressed_actions: '', timestamp: '2026-03-12T21:52:00Z' },
  { decision_id: 'D-904', user_id: 'U5', triggered_rules: 'R-04|R-02|R-01', selected_action: 'CRITICAL_ALERT', suppressed_actions: 'SPEND_ALERT|DATA_USAGE_WARNING', timestamp: '2026-03-12T21:44:00Z' },
];

export const actions: Action[] = [
  { action_id: 'A-1000', user_id: 'U1', action_type: 'DATA_USAGE_WARNING', created_at: '2026-03-12T22:00:00Z' },
  { action_id: 'A-1001', user_id: 'U2', action_type: 'SPEND_ALERT', created_at: '2026-03-12T21:56:00Z' },
  { action_id: 'A-1002', user_id: 'U3', action_type: 'CONTENT_COOLDOWN_SUGGESTION', created_at: '2026-03-12T21:52:00Z' },
  { action_id: 'A-1004', user_id: 'U5', action_type: 'CRITICAL_ALERT', created_at: '2026-03-12T21:44:00Z' },
];

// Helper functions
export const getUserById = (userId: string): User | undefined => 
  users.find(u => u.user_id === userId);

export const getUserStateById = (userId: string): UserState | undefined => 
  userStates.find(s => s.user_id === userId);

export const getEventsByUserId = (userId: string): Event[] => 
  events.filter(e => e.user_id === userId);

export const getServiceIcon = (service: string): string => {
  const icons: Record<string, string> = {
    'Superonline': '🌐',
    'TV+': '📺',
    'Paycell': '💳',
    'Fizy': '🎵',
    'Game+': '🎮',
  };
  return icons[service] || '📡';
};

export const getActionColor = (actionType: string): 'destructive' | 'warning' | 'success' | 'default' => {
  if (actionType.includes('CRITICAL')) return 'destructive';
  if (actionType.includes('WARNING') || actionType.includes('ALERT')) return 'warning';
  if (actionType.includes('NUDGE') || actionType.includes('SUGGESTION')) return 'success';
  return 'default';
};

export const formatTimestamp = (timestamp: string): string => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
};

export const formatDate = (timestamp: string): string => {
  const date = new Date(timestamp);
  return date.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' });
};
