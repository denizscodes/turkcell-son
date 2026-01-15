import { Users, Activity, AlertTriangle, Zap, Wifi, CreditCard, Clock } from 'lucide-react';
import { Header } from '@/components/dashboard/Header';
import { StatCard } from '@/components/dashboard/StatCard';
import { SimulationControls } from '@/components/dashboard/SimulationControls';
import { LiveEventsFeed } from '@/components/dashboard/LiveEventsFeed';
import { LiveUserStateTable } from '@/components/dashboard/LiveUserStateTable';
import { LiveDecisionsLog } from '@/components/dashboard/LiveDecisionsLog';
import { LiveActionsOverview } from '@/components/dashboard/LiveActionsOverview';
import { RulesManagement } from '@/components/dashboard/RulesManagement';
import { AnalyticsCharts } from '@/components/dashboard/AnalyticsCharts';
import { useRealtimeData } from '@/hooks/useRealtimeData';

const Index = () => {
  const {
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
    refetch,
  } = useRealtimeData();

  // Calculate stats from live data
  const highRiskUsers = userStates.filter(s => s.risk_level === 'HIGH').length;
  const totalDataUsage = userStates.reduce((sum, s) => sum + Number(s.internet_today_gb), 0);
  const totalSpend = userStates.reduce((sum, s) => sum + Number(s.spend_today_try), 0);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-6 py-6">
        {/* Simulation Controls */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Dashboard</h2>
            <p className="text-sm text-muted-foreground">
              Gerçek zamanlı event simülasyonu ve karar motoru izleme
            </p>
          </div>
          <SimulationControls
            isSimulating={isSimulating}
            onStart={startSimulation}
            onStop={stopSimulation}
            onSingleEvent={simulateEvent}
            onRefresh={refetch}
            onClearEvents={clearAllEvents}
            onBulkEvents={simulateBulkEvents}
          />
        </div>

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
            value={events.length}
            subtitle="All services"
            icon={Activity}
            trend={events.length > 0 ? { value: 12, label: 'live' } : undefined}
          />
          <StatCard
            title="Data Usage"
            value={`${totalDataUsage.toFixed(1)} GB`}
            subtitle="Superonline"
            icon={Wifi}
          />
          <StatCard
            title="Total Spend"
            value={`₺${totalSpend.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}`}
            subtitle="Paycell transactions"
            icon={CreditCard}
            variant={totalSpend > 1000 ? 'warning' : 'default'}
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
            title="Decisions Made"
            value={decisions.length}
            subtitle="Rule evaluations"
            icon={Clock}
            variant="success"
          />
        </div>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Left Column - Events Feed */}
          <div className="lg:col-span-1">
            <LiveEventsFeed events={events} loading={loading} />
          </div>
          
          {/* Right Column - User States */}
          <div className="lg:col-span-2">
            <LiveUserStateTable userStates={userStates} loading={loading} />
          </div>
        </div>

        {/* Analytics Charts - Full Width */}
        <div className="mb-6">
          <AnalyticsCharts events={events} actions={actions} userStates={userStates} />
        </div>

        {/* Bottom Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Rules Management */}
          <div className="lg:col-span-1">
            <RulesManagement rules={rules} onRuleChange={refetch} />
          </div>
          
          {/* Decisions Log */}
          <div className="lg:col-span-1">
            <LiveDecisionsLog decisions={decisions} loading={loading} />
          </div>
          
          {/* Actions Overview */}
          <div className="lg:col-span-1">
            <LiveActionsOverview actions={actions} loading={loading} />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/30 mt-8">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Turkcell Decision Engine v1.0</span>
            <span>
              {isSimulating ? (
                <span className="text-success flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-success pulse-live" />
                  Simülasyon aktif
                </span>
              ) : (
                `Last sync: ${new Date().toLocaleTimeString('tr-TR')}`
              )}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
