import { useState } from 'react';
import { Code2, Plus, Power, Trash2, Edit2, Check, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Database } from '@/integrations/supabase/types';

type Rule = Database['public']['Tables']['rules']['Row'];

interface RulesManagementProps {
  rules: Rule[];
  onRuleChange: () => void;
}

export const RulesManagement = ({ rules, onRuleChange }: RulesManagementProps) => {
  const [editingRule, setEditingRule] = useState<string | null>(null);
  const [newRule, setNewRule] = useState({ rule_id: '', condition: '', action: '', priority: 5 });
  const [showAddForm, setShowAddForm] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Rule>>({});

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
    if (!newRule.rule_id || !newRule.condition || !newRule.action) {
      toast.error('Tüm alanları doldurun');
      return;
    }

    const { error } = await supabase.from('rules').insert({
      rule_id: newRule.rule_id,
      condition: newRule.condition,
      action: newRule.action,
      priority: newRule.priority,
      is_active: true,
    });

    if (error) {
      toast.error('Kural eklenemedi: ' + error.message);
    } else {
      toast.success('Kural eklendi');
      setNewRule({ rule_id: '', condition: '', action: '', priority: 5 });
      setShowAddForm(false);
      onRuleChange();
    }
  };

  const handleStartEdit = (rule: Rule) => {
    setEditingRule(rule.id);
    setEditForm({
      condition: rule.condition,
      action: rule.action,
      priority: rule.priority,
    });
  };

  const handleSaveEdit = async (rule: Rule) => {
    const { error } = await supabase
      .from('rules')
      .update({
        condition: editForm.condition,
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
          <div className="grid grid-cols-2 gap-3">
            <Input
              placeholder="Kural ID (örn: R-07)"
              value={newRule.rule_id}
              onChange={(e) => setNewRule({ ...newRule, rule_id: e.target.value })}
              className="font-mono text-sm"
            />
            <Input
              type="number"
              placeholder="Öncelik"
              value={newRule.priority}
              onChange={(e) => setNewRule({ ...newRule, priority: parseInt(e.target.value) || 5 })}
              min={1}
              max={10}
            />
          </div>
          <Input
            placeholder="Koşul (örn: internet_today_gb > 20)"
            value={newRule.condition}
            onChange={(e) => setNewRule({ ...newRule, condition: e.target.value })}
            className="font-mono text-sm"
          />
          <Input
            placeholder="Aksiyon (örn: DATA_LIMIT_WARNING)"
            value={newRule.action}
            onChange={(e) => setNewRule({ ...newRule, action: e.target.value })}
          />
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
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Input
                    type="number"
                    value={editForm.priority}
                    onChange={(e) => setEditForm({ ...editForm, priority: parseInt(e.target.value) || 5 })}
                    className="w-20"
                    min={1}
                    max={10}
                  />
                  <Input
                    value={editForm.action}
                    onChange={(e) => setEditForm({ ...editForm, action: e.target.value })}
                    className="flex-1"
                  />
                </div>
                <Input
                  value={editForm.condition}
                  onChange={(e) => setEditForm({ ...editForm, condition: e.target.value })}
                  className="font-mono text-sm"
                />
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
