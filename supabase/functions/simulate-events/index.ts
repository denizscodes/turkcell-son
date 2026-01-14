import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Services and their event types
const SERVICES = [
  { name: 'Superonline', eventType: 'USAGE', unit: 'GB', minValue: 0.5, maxValue: 3.0 },
  { name: 'TV+', eventType: 'CONTENT_CONSUMPTION', unit: 'MIN', minValue: 15, maxValue: 60 },
  { name: 'Paycell', eventType: 'PAYMENT', unit: 'TRY', minValue: 20, maxValue: 150 },
  { name: 'Fizy', eventType: 'CONTENT_CONSUMPTION', unit: 'MIN', minValue: 10, maxValue: 45 },
  { name: 'Game+', eventType: 'CONTENT_CONSUMPTION', unit: 'MIN', minValue: 20, maxValue: 90 },
];

const USERS = ['U1', 'U2', 'U3', 'U4', 'U5'];

// Rule evaluation functions
interface UserState {
  user_id: string;
  internet_today_gb: number;
  spend_today_try: number;
  content_minutes_today: number;
  risk_level: string;
}

interface Rule {
  rule_id: string;
  condition: string;
  action: string;
  priority: number;
  is_active: boolean;
}

function evaluateRules(userState: UserState, rules: Rule[]): Rule[] {
  const triggeredRules: Rule[] = [];
  
  for (const rule of rules) {
    if (!rule.is_active) continue;
    
    let triggered = false;
    const { internet_today_gb, spend_today_try, content_minutes_today } = userState;
    
    // Simple rule evaluation
    if (rule.condition.includes('&&')) {
      // Combined condition
      if (rule.condition.includes('internet_today_gb > 15') && 
          rule.condition.includes('spend_today_try > 300')) {
        triggered = internet_today_gb > 15 && spend_today_try > 300;
      }
    } else if (rule.condition.includes('BETWEEN')) {
      // Range condition
      if (rule.condition.includes('internet_today_gb')) {
        triggered = internet_today_gb >= 10 && internet_today_gb <= 15;
      } else if (rule.condition.includes('spend_today_try')) {
        triggered = spend_today_try >= 200 && spend_today_try <= 300;
      }
    } else {
      // Simple condition
      if (rule.condition === 'internet_today_gb > 15') {
        triggered = internet_today_gb > 15;
      } else if (rule.condition === 'spend_today_try > 300') {
        triggered = spend_today_try > 300;
      } else if (rule.condition === 'content_minutes_today > 240') {
        triggered = content_minutes_today > 240;
      }
    }
    
    if (triggered) {
      triggeredRules.push(rule);
    }
  }
  
  return triggeredRules.sort((a, b) => a.priority - b.priority);
}

function calculateRiskLevel(state: UserState): string {
  const highRiskConditions = [
    state.internet_today_gb > 15,
    state.spend_today_try > 300,
    state.content_minutes_today > 240,
  ];
  
  const trueCount = highRiskConditions.filter(Boolean).length;
  
  if (trueCount >= 2) return 'HIGH';
  if (trueCount === 1) return 'MEDIUM';
  return 'LOW';
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Generate a random event
    const randomUser = USERS[Math.floor(Math.random() * USERS.length)];
    const randomService = SERVICES[Math.floor(Math.random() * SERVICES.length)];
    const randomValue = Number(
      (randomService.minValue + Math.random() * (randomService.maxValue - randomService.minValue)).toFixed(1)
    );
    
    const eventId = `EVT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const timestamp = new Date().toISOString();

    console.log(`Generating event: ${eventId} for user ${randomUser}`);

    // Insert the event
    const { data: eventData, error: eventError } = await supabase
      .from('events')
      .insert({
        event_id: eventId,
        user_id: randomUser,
        service: randomService.name,
        event_type: randomService.eventType,
        value: randomValue,
        unit: randomService.unit,
        timestamp: timestamp,
      })
      .select()
      .single();

    if (eventError) {
      console.error('Error inserting event:', eventError);
      throw eventError;
    }

    console.log(`Event inserted:`, eventData);

    // Get current user state
    const { data: currentState, error: stateError } = await supabase
      .from('user_states')
      .select('*')
      .eq('user_id', randomUser)
      .single();

    if (stateError) {
      console.error('Error fetching user state:', stateError);
      throw stateError;
    }

    // Calculate new state values based on event type
    let newState = { ...currentState };
    
    if (randomService.eventType === 'USAGE') {
      newState.internet_today_gb = Number((currentState.internet_today_gb + randomValue).toFixed(1));
    } else if (randomService.eventType === 'PAYMENT') {
      newState.spend_today_try = Number((currentState.spend_today_try + randomValue).toFixed(1));
    } else if (randomService.eventType === 'CONTENT_CONSUMPTION') {
      newState.content_minutes_today = Number((currentState.content_minutes_today + randomValue).toFixed(1));
    }

    // Calculate risk level
    newState.risk_level = calculateRiskLevel(newState);

    // Update user state
    const { error: updateError } = await supabase
      .from('user_states')
      .update({
        internet_today_gb: newState.internet_today_gb,
        spend_today_try: newState.spend_today_try,
        content_minutes_today: newState.content_minutes_today,
        risk_level: newState.risk_level,
        updated_at: timestamp,
      })
      .eq('user_id', randomUser);

    if (updateError) {
      console.error('Error updating user state:', updateError);
      throw updateError;
    }

    console.log(`User state updated for ${randomUser}:`, newState);

    // Get active rules
    const { data: rules, error: rulesError } = await supabase
      .from('rules')
      .select('*')
      .eq('is_active', true);

    if (rulesError) {
      console.error('Error fetching rules:', rulesError);
      throw rulesError;
    }

    // Evaluate rules
    const triggeredRules = evaluateRules(newState, rules || []);
    
    let decision = null;
    let action = null;

    if (triggeredRules.length > 0) {
      // Select highest priority action (lowest priority number)
      const selectedRule = triggeredRules[0];
      const suppressedActions = triggeredRules.slice(1).map(r => r.action);
      
      const decisionId = `D-${Date.now()}`;
      const actionId = `A-${Date.now()}`;

      // Insert decision
      const { data: decisionData, error: decisionError } = await supabase
        .from('decisions')
        .insert({
          decision_id: decisionId,
          user_id: randomUser,
          triggered_rules: triggeredRules.map(r => r.rule_id).join('|'),
          selected_action: selectedRule.action,
          suppressed_actions: suppressedActions.join('|'),
          timestamp: timestamp,
        })
        .select()
        .single();

      if (decisionError) {
        console.error('Error inserting decision:', decisionError);
      } else {
        decision = decisionData;
        console.log(`Decision created:`, decision);
      }

      // Generate action message
      const messages: Record<string, string> = {
        'CRITICAL_ALERT': `⚠️ Kritik uyarı! Günlük internet ve harcama limitiniz aşıldı.`,
        'DATA_USAGE_WARNING': `📊 İnternet kullanımınız günlük limitin üzerinde.`,
        'SPEND_ALERT': `💰 Günlük harcama limitiniz aşıldı.`,
        'CONTENT_COOLDOWN_SUGGESTION': `📺 Uzun süre içerik izlediniz, mola vermenizi öneririz.`,
        'DATA_USAGE_NUDGE': `📶 İnternet kullanımınız yükselmekte.`,
        'SPEND_NUDGE': `💳 Harcamalarınız artmakta.`,
      };

      // Insert action
      const { data: actionData, error: actionError } = await supabase
        .from('actions')
        .insert({
          action_id: actionId,
          user_id: randomUser,
          action_type: selectedRule.action,
          message: messages[selectedRule.action] || 'Bildirim gönderildi.',
          created_at: timestamp,
        })
        .select()
        .single();

      if (actionError) {
        console.error('Error inserting action:', actionError);
      } else {
        action = actionData;
        console.log(`Action created:`, action);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        event: eventData,
        userState: newState,
        triggeredRules: triggeredRules.map(r => r.rule_id),
        decision,
        action,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in simulate-events function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
