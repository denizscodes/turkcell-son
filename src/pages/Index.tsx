import { Users, Activity, AlertTriangle, Zap, Wifi, CreditCard, Clock } from 'lucide-react';
import { Header } from '@/components/dashboard/Header';
import { StatCard } from '@/components/dashboard/StatCard';
import { EventsFeed } from '@/components/dashboard/EventsFeed';
import { UserStateTable } from '@/components/dashboard/UserStateTable';
import { RulesPanel } from '@/components/dashboard/RulesPanel';
import { DecisionsLog } from '@/components/dashboard/DecisionsLog';
import { ActionsOverview } from '@/components/dashboard/ActionsOverview';
import { events, userStates, rules, actions } from '@/data/mockData';

const Index = () => {
  // Calculate stats
  const highRiskUsers = userStates.filter(s => s.risk_level === 'HIGH').length;
  const totalEvents = events.length;
  const totalDataUsage = events
    .filter(e => e.event_type === 'USAGE')
    .reduce((sum, e) => sum + e.value, 0);
  const totalSpend = events
    .filter(e => e.event_type === 'PAYMENT')
    .reduce((sum, e) => sum + e.value, 0);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-6 py-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            title="Active Users"
            value={userStates.length}
            subtitle={`${highRiskUsers} high risk`}
            icon={Users}
            variant={highRiskUsers > 2 ? 'danger' : 'default'}
          />
          <StatCard
            title="Events Today"
            value={totalEvents}
            subtitle="All services"
            icon={Activity}
            trend={{ value: 12, label: 'vs yesterday' }}
          />
          <StatCard
            title="Data Usage"
            value={`${totalDataUsage.toFixed(1)} GB`}
            subtitle="Superonline"
            icon={Wifi}
          />
          <StatCard
            title="Total Spend"
            value={`₺${totalSpend.toLocaleString()}`}
            subtitle="Paycell transactions"
            icon={CreditCard}
            variant="warning"
          />
        </div>

        {/* Secondary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <StatCard
            title="Active Rules"
            value={rules.length}
            subtitle="Decision engine"
            icon={Zap}
          />
          <StatCard
            title="Alerts Sent"
            value={actions.length}
            subtitle="BiP notifications"
            icon={AlertTriangle}
            variant={actions.length > 3 ? 'warning' : 'default'}
          />
          <StatCard
            title="Avg Response"
            value="1.2s"
            subtitle="Rule evaluation time"
            icon={Clock}
            variant="success"
          />
        </div>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Left Column - Events Feed */}
          <div className="lg:col-span-1">
            <EventsFeed />
          </div>
          
          {/* Right Column - User States */}
          <div className="lg:col-span-2">
            <UserStateTable />
          </div>
        </div>

        {/* Bottom Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Rules Panel */}
          <div className="lg:col-span-1">
            <RulesPanel />
          </div>
          
          {/* Decisions Log */}
          <div className="lg:col-span-1">
            <DecisionsLog />
          </div>
          
          {/* Actions Overview */}
          <div className="lg:col-span-1">
            <ActionsOverview />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/30 mt-8">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Turkcell Decision Engine v1.0</span>
            <span>Last sync: {new Date().toLocaleTimeString('tr-TR')}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
