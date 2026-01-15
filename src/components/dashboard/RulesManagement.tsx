import { useState } from 'react';
import { Code2, Plus, Trash2, Edit2, Check, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Database } from '@/integrations/supabase/types';

type Rule = Database['public']['Tables']['rules']['Row'];

interface RulesManagementProps {
  rules: Rule[];
  onRuleChange: () => void;
}

// Available variables for rule conditions
const VARIABLES = [
  { value: 'internet_today_gb', label: 'İnternet (GB)', unit: 'GB' },
  { value: 'spend_today_try', label: 'Harcama (₺)', unit: '₺' },
  { value: 'content_minutes_today', label: 'İçerik (dk)', unit: 'dk' },
];

// Available operators
const OPERATORS = [
  { value: '>', label: '>' },
  { value: '<', label: '<' },
  { value: '>=', label: '>=' },
  { value: '<=', label: '<=' },
  { value: '==', label: '==' },
  { value: 'BETWEEN', label: 'BETWEEN' },
];

// Available actions
const ACTIONS = [
  { value: 'DATA_USAGE_WARNING', label: 'Veri Kullanım Uyarısı' },
  { value: 'DATA_USAGE_NUDGE', label: 'Veri Kullanım Bildirimi' },
  { value: 'SPEND_ALERT', label: 'Harcama Uyarısı' },
  { value: 'SPEND_NUDGE', label: 'Harcama Bildirimi' },
  { value: 'CONTENT_COOLDOWN_SUGGESTION', label: 'İçerik Mola Önerisi' },
  { value: 'CRITICAL_ALERT', label: 'Kritik Uyarı' },
  { value: 'DATA_LIMIT_WARNING', label: 'Veri Limit Uyarısı' },
  { value: 'CUSTOM_ALERT', label: 'Özel Uyarı' },
];

interface RuleFormState {
  rule_id: string;
  variable: string;
  operator: string;
  value1: string;
  value2: string;
  action: string;
  priority: number;
}

const buildCondition = (form: RuleFormState): string => {
  if (form.operator === 'BETWEEN') {
    return `${form.variable} BETWEEN ${form.value1} AND ${form.value2}`;
  }
  return `${form.variable} ${form.operator} ${form.value1}`;
};

const parseCondition = (condition: string): Partial<RuleFormState> => {
  // Try BETWEEN pattern first
  const betweenMatch = condition.match(/(\w+)\s+BETWEEN\s+([\d.]+)\s+AND\s+([\d.]+)/i);
  if (betweenMatch) {
    return {
      variable: betweenMatch[1],
      operator: 'BETWEEN',
      value1: betweenMatch[2],
      value2: betweenMatch[3],
    };
  }
  
  // Try simple comparison
  const simpleMatch = condition.match(/(\w+)\s*(>=|<=|==|>|<)\s*([\d.]+)/);
  if (simpleMatch) {
    return {
      variable: simpleMatch[1],
      operator: simpleMatch[2],
      value1: simpleMatch[3],
      value2: '',
    };
  }
  
  return { variable: '', operator: '>', value1: '', value2: '' };
};

export const RulesManagement = ({ rules, onRuleChange }: RulesManagementProps) => {
  const [editingRule, setEditingRule] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newRule, setNewRule] = useState<RuleFormState>({
    rule_id: '',
    variable: 'internet_today_gb',
    operator: '>',
    value1: '',
    value2: '',
    action: 'DATA_USAGE_WARNING',
    priority: 5,
  });
  const [editForm, setEditForm] = useState<RuleFormState>({
    rule_id: '',
    variable: '',
    operator: '>',
    value1: '',
    value2: '',
    action: '',
    priority: 5,
  });

  const sortedRules = [...rules].sort((a, b) => a.priority - b.priority);

  const getPriorityColor = (priority: number) => {
    if (priority === 1) return 'bg-destructive/20 text-destructive border-destructive/30';
    if (priority <= 3) return 'bg-warning/20 text-warning border-warning/30';
    return 'bg-muted text-muted-foreground border-border';
  };

  const handleToggleActive = async (rule: Rule) => {
    const { error } = await supabase
      .from('rules')
      .update({ is_active: !rule.is_active })
      .eq('id', rule.id);

    if (error) {
      toast.error('Kural güncellenemedi');
    } else {
      toast.success(`Kural ${!rule.is_active ? 'aktif' : 'pasif'} edildi`);
      onRuleChange();
    }
  };

  const handleAddRule = async () => {
    if (!newRule.rule_id || !newRule.value1) {
      toast.error('Tüm alanları doldurun');
      return;
    }

    const condition = buildCondition(newRule);

    const { error } = await supabase.from('rules').insert({
      rule_id: newRule.rule_id,
      condition,
      action: newRule.action,
      priority: newRule.priority,
      is_active: true,
    });

    if (error) {
      toast.error('Kural eklenemedi: ' + error.message);
    } else {
      toast.success('Kural eklendi');
      setNewRule({
        rule_id: '',
        variable: 'internet_today_gb',
        operator: '>',
        value1: '',
        value2: '',
        action: 'DATA_USAGE_WARNING',
        priority: 5,
      });
      setShowAddForm(false);
      onRuleChange();
    }
  };

  const handleStartEdit = (rule: Rule) => {
    const parsed = parseCondition(rule.condition);
    setEditingRule(rule.id);
    setEditForm({
      rule_id: rule.rule_id,
      variable: parsed.variable || 'internet_today_gb',
      operator: parsed.operator || '>',
      value1: parsed.value1 || '',
      value2: parsed.value2 || '',
      action: rule.action,
      priority: rule.priority,
    });
  };

  const handleSaveEdit = async (rule: Rule) => {
    const condition = buildCondition(editForm);
    
    const { error } = await supabase
      .from('rules')
      .update({
        condition,
        action: editForm.action,
        priority: editForm.priority,
      })
      .eq('id', rule.id);

    if (error) {
      toast.error('Kural güncellenemedi');
    } else {
      toast.success('Kural güncellendi');
      setEditingRule(null);
      onRuleChange();
    }
  };

  const handleDeleteRule = async (rule: Rule) => {
    const { error } = await supabase.from('rules').delete().eq('id', rule.id);

    if (error) {
      toast.error('Kural silinemedi');
    } else {
      toast.success('Kural silindi');
      onRuleChange();
    }
  };

  const RuleFormFields = ({ 
    form, 
    setForm, 
    showRuleId = true 
  }: { 
    form: RuleFormState; 
    setForm: (f: RuleFormState) => void;
    showRuleId?: boolean;
  }) => (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        {showRuleId && (
          <Input
            placeholder="Kural ID (örn: R-07)"
            value={form.rule_id}
            onChange={(e) => setForm({ ...form, rule_id: e.target.value })}
            className="font-mono text-sm"
          />
        )}
        <Input
          type="number"
          placeholder="Öncelik"
          value={form.priority}
          onChange={(e) => setForm({ ...form, priority: parseInt(e.target.value) || 5 })}
          min={1}
          max={10}
          className={showRuleId ? '' : 'col-span-2'}
        />
      </div>
      
      {/* Condition Builder */}
      <div className="p-3 rounded-lg bg-background/50 border border-border/50 space-y-3">
        <p className="text-xs text-muted-foreground font-medium">Koşul</p>
        <div className="flex gap-2 items-center flex-wrap">
          <Select
            value={form.variable}
            onValueChange={(v) => setForm({ ...form, variable: v })}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Değişken" />
            </SelectTrigger>
            <SelectContent>
              {VARIABLES.map((v) => (
                <SelectItem key={v.value} value={v.value}>
                  {v.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={form.operator}
            onValueChange={(v) => setForm({ ...form, operator: v })}
          >
            <SelectTrigger className="w-[100px]">
              <SelectValue placeholder="Operatör" />
            </SelectTrigger>
            <SelectContent>
              {OPERATORS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            type="number"
            placeholder="Değer"
            value={form.value1}
            onChange={(e) => setForm({ ...form, value1: e.target.value })}
            className="w-[80px]"
          />

          {form.operator === 'BETWEEN' && (
            <>
              <span className="text-muted-foreground text-sm">VE</span>
              <Input
                type="number"
                placeholder="Değer 2"
                value={form.value2}
                onChange={(e) => setForm({ ...form, value2: e.target.value })}
                className="w-[80px]"
              />
            </>
          )}
        </div>
        <code className="block text-xs font-mono text-muted-foreground">
          {buildCondition(form) || 'Koşul önizleme...'}
        </code>
      </div>

      {/* Action Select */}
      <Select
        value={form.action}
        onValueChange={(v) => setForm({ ...form, action: v })}
      >
        <SelectTrigger>
          <SelectValue placeholder="Aksiyon seç" />
        </SelectTrigger>
        <SelectContent>
          {ACTIONS.map((a) => (
            <SelectItem key={a.value} value={a.value}>
              {a.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );

  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Code2 className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Kural Yönetimi</h2>
        </div>
        <Button 
          size="sm" 
          variant="outline" 
          onClick={() => setShowAddForm(!showAddForm)}
          className="gap-1"
        >
          <Plus className="h-4 w-4" />
          Yeni Kural
        </Button>
      </div>

      {/* Add New Rule Form */}
      {showAddForm && (
        <div className="mb-4 p-4 rounded-lg bg-muted/30 border border-border space-y-3 slide-in">
          <RuleFormFields form={newRule} setForm={setNewRule} showRuleId={true} />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleAddRule} className="gap-1">
              <Check className="h-4 w-4" />
              Ekle
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setShowAddForm(false)}>
              <X className="h-4 w-4" />
              İptal
            </Button>
          </div>
        </div>
      )}

      {/* Rules List */}
      <div className="space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar">
        {sortedRules.map((rule) => (
          <div
            key={rule.id}
            className={cn(
              "p-4 rounded-lg border transition-all",
              rule.is_active 
                ? "bg-muted/30 border-border/50 hover:border-primary/30" 
                : "bg-muted/10 border-border/30 opacity-60"
            )}
          >
            {editingRule === rule.id ? (
              <div className="space-y-3">
                <RuleFormFields form={editForm} setForm={setEditForm} showRuleId={false} />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleSaveEdit(rule)}>
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditingRule(null)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <>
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
                    {!rule.is_active && (
                      <Badge variant="secondary" className="text-xs">
                        Pasif
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={rule.is_active}
                      onCheckedChange={() => handleToggleActive(rule)}
                      className="scale-75"
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      onClick={() => handleStartEdit(rule)}
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      onClick={() => handleDeleteRule(rule)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                <Badge className="mb-2 text-xs">{rule.action}</Badge>

                <code className="block text-xs font-mono text-muted-foreground bg-background/50 rounded px-2 py-1.5 overflow-x-auto">
                  {rule.condition}
                </code>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
