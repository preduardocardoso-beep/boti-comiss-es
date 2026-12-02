import { ChristmasFooter } from '@/components/christmas/ChristmasLayer';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useCommission } from '@/hooks/useCommission';
import { useCycleHistory } from '@/hooks/useCycleHistory';
import { getCurrentCycle, getClosingCycle } from '@/lib/getCurrentCycle';
import { Dashboard } from '@/components/Dashboard';
import { OrderForm } from '@/components/OrderForm';
import { OrderList } from '@/components/OrderList';
import { CommissionSummary } from '@/components/CommissionSummary';
import { ConfigPanel } from '@/components/ConfigPanel';
import { ExportButton } from '@/components/ExportButton';
import { FinancialProjection } from '@/components/FinancialProjection';
import { CycleHistoryPanel } from '@/components/CycleHistoryPanel';
import { WeeklyGoalPanel } from '@/components/WeeklyGoalPanel';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { LogOut, Loader2, Users, RefreshCw, Settings, Calculator, CalendarDays, History, CalendarRange } from 'lucide-react';



const Index = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading, signOut } = useAuth();
  const { 
    data, 
    stats, 
    loading: dataLoading, 
    addInicio, 
    addInicioOff,
    addReinicio, 
    removeInicio, 
    removeReinicio,
    updateConfig,
    resetCycle
  } = useCommission();
  const { history, loading: historyLoading, saveCycleSnapshot, deleteHistory } = useCycleHistory();
  const currentCycle = getCurrentCycle();

  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('rv_active_tab') || 'inicios';
  });

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    localStorage.setItem('rv_active_tab', value);
  };

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [authLoading, user, navigate]);

  if (!user && !authLoading) {
    return null;
  }

  if (authLoading || dataLoading || historyLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  // Get next tier values for projection
  const getNextTierValue = (tiers: { threshold: number; value: number }[], currentCount: number) => {
    const nextTier = tiers.find(t => t.threshold > currentCount);
    return nextTier ? nextTier.value : tiers[tiers.length - 1]?.value || 0;
  };

  const nextInicioTierValue = getNextTierValue(stats.iniciosTiers, data.inicios.length);
  const nextReinicioTierValue = getNextTierValue(stats.reiniciosTiers, data.reinicios.length);
  
  // Sonho Grande values (last tier)
  const sonhoGrandeInicioValue = stats.iniciosTiers[stats.iniciosTiers.length - 1]?.value || 45;
  const sonhoGrandeReinicioValue = stats.reiniciosTiers[stats.reiniciosTiers.length - 1]?.value || 20;

  const handleSaveCycleBeforeReset = async () => {
    const closingCycle = getClosingCycle();
    const cycleName = closingCycle?.ciclo || currentCycle?.ciclo || `Ciclo ${new Date().toLocaleDateString('pt-BR')}`;
    await saveCycleSnapshot({
      cycleName,
      iniciosCount: stats.iniciosCount,
      reiniciosCount: stats.reiniciosCount,
      iniciosCommission: stats.iniciosCommission,
      reiniciosCommission: stats.reiniciosCommission,
      totalCommission: stats.totalCommission,
      iniciosTierName: stats.iniciosTier.name,
      reiniciosTierName: stats.reiniciosTier.name,
      iniciosData: data.inicios,
      reiniciosData: data.reinicios,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="relative sm:sticky sm:top-0 sm:z-50 border-b border-border bg-background">
        <div className="container mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-2">
          <ExportButton 
            inicios={data.inicios}
            iniciosNormal={data.iniciosNormal}
            iniciosOff={data.iniciosOff}
            reinicios={data.reinicios}
            iniciosTiers={stats.iniciosTiers}
            reiniciosTiers={stats.reiniciosTiers}
            stats={{
              iniciosCount: stats.iniciosCount,
              reiniciosCount: stats.reiniciosCount,
              iniciosCommission: stats.iniciosCommission,
              reiniciosCommission: stats.reiniciosCommission,
              totalCommission: stats.totalCommission,
              iniciosTierName: stats.iniciosTier.name,
              reiniciosTierName: stats.reiniciosTier.name,
              iniciosNormalCount: stats.iniciosNormalCount,
              iniciosOffCount: stats.iniciosOffCount,
            }}
            config={{
              iniciosMeta: data.config.iniciosMeta,
              reiniciosMeta: data.config.reiniciosMeta,
            }}
          />
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="outline" size="sm" onClick={() => navigate('/ciclos')} className="gap-1.5">
              <CalendarDays className="h-4 w-4" />
              <span className="sr-only sm:not-sr-only">Ciclos</span>
            </Button>
            <span className="text-sm text-muted-foreground hidden md:block truncate max-w-[200px]">
              {user?.email}
            </span>
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Sair</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 space-y-6">



        <Dashboard

          iniciosCount={stats.iniciosCount}
          reiniciosCount={stats.reiniciosCount}
          iniciosCommission={stats.iniciosCommission}
          reiniciosCommission={stats.reiniciosCommission}
          totalCommission={stats.totalCommission}
          iniciosProgress={stats.iniciosProgress}
          reiniciosProgress={stats.reiniciosProgress}
          iniciosTierName={stats.iniciosTier.name}
          reiniciosTierName={stats.reiniciosTier.name}
          iniciosNormalCount={stats.iniciosNormalCount}
          iniciosOffCount={stats.iniciosOffCount}
        />

        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-6 mb-6">
            <TabsTrigger value="inicios" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Inícios</span>
            </TabsTrigger>
            <TabsTrigger value="inicios_off" className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-gold/20 text-gold-foreground border border-gold/40 leading-none">
                IN OFF
              </span>
              <span className="hidden sm:inline">Início Off</span>
            </TabsTrigger>

            <TabsTrigger value="reinicios" className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4" />
              <span className="hidden sm:inline">Reinícios</span>
            </TabsTrigger>
            <TabsTrigger value="projecao" className="flex items-center gap-2">
              <Calculator className="h-4 w-4" />
              <span className="hidden sm:inline">Projeção</span>
            </TabsTrigger>
            <TabsTrigger value="historico" className="flex items-center gap-2">
              <History className="h-4 w-4" />
              <span className="hidden sm:inline">Histórico</span>
            </TabsTrigger>
            <TabsTrigger value="config" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Configuração</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="inicios" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              <OrderForm onSubmit={addInicio} type="inicio" existingOrders={[...data.inicios, ...data.reinicios]} />
              <CommissionSummary 
                count={data.inicios.length}
                tier={stats.iniciosTier}
                tiers={stats.iniciosTiers}
                commission={stats.iniciosCommission}
                type="inicio"
                cycleMeta={data.config.iniciosMeta}
              />
            </div>
            <OrderList orders={data.iniciosNormal} onRemove={removeInicio} type="inicio" />
          </TabsContent>

          <TabsContent value="inicios_off" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              <OrderForm onSubmit={addInicioOff} type="inicio_off" existingOrders={[...data.inicios, ...data.reinicios]} />
              <CommissionSummary 
                count={data.inicios.length}
                tier={stats.iniciosTier}
                tiers={stats.iniciosTiers}
                commission={stats.iniciosCommission}
                type="inicio"
                cycleMeta={data.config.iniciosMeta}
              />
            </div>
            <OrderList orders={data.iniciosOff} onRemove={removeInicio} type="inicio_off" />
          </TabsContent>

          <TabsContent value="reinicios" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              <OrderForm onSubmit={addReinicio} type="reinicio" existingOrders={[...data.inicios, ...data.reinicios]} />
              <CommissionSummary 
                count={data.reinicios.length}
                tier={stats.reiniciosTier}
                tiers={stats.reiniciosTiers}
                commission={stats.reiniciosCommission}
                type="reinicio"
                cycleMeta={data.config.reiniciosMeta}
              />
            </div>
            <OrderList orders={data.reinicios} onRemove={removeReinicio} type="reinicio" />
          </TabsContent>

          <TabsContent value="projecao" className="space-y-6">
            <Tabs defaultValue="financeira" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="financeira" className="flex items-center gap-2">
                  <Calculator className="h-4 w-4" />
                  Financeira
                </TabsTrigger>
                <TabsTrigger
                  value="semanal"
                  className="flex items-center gap-2 data-[state=active]:gradient-gold data-[state=active]:text-white data-[state=active]:shadow-gold"
                >
                  <CalendarRange className="h-4 w-4" />
                  Meta Semanal
                </TabsTrigger>
              </TabsList>

              <TabsContent value="financeira">
                <FinancialProjection
                  currentInicios={data.inicios.length}
                  currentReinicios={data.reinicios.length}
                  inicioTierValue={stats.iniciosTier.value}
                  reinicioTierValue={stats.reiniciosTier.value}
                  iniciosMeta={data.config.iniciosMeta}
                  reiniciosMeta={data.config.reiniciosMeta}
                  nextInicioTierValue={nextInicioTierValue}
                  nextReinicioTierValue={nextReinicioTierValue}
                  sonhoGrandeInicioValue={sonhoGrandeInicioValue}
                  sonhoGrandeReinicioValue={sonhoGrandeReinicioValue}
                />
              </TabsContent>

              <TabsContent value="semanal">
                <WeeklyGoalPanel inicios={data.inicios} reinicios={data.reinicios} />
              </TabsContent>
            </Tabs>
          </TabsContent>


          <TabsContent value="historico">
            <CycleHistoryPanel history={history} onDelete={deleteHistory} />
          </TabsContent>

          <TabsContent value="config">
            <ConfigPanel 
              config={data.config}
              onUpdateConfig={updateConfig}
              onResetCycle={resetCycle}
              onSaveCycleBeforeReset={handleSaveCycleBeforeReset}
              iniciosTiers={stats.iniciosTiers}
              reiniciosTiers={stats.reiniciosTiers}
            />
          </TabsContent>
        </Tabs>
        <ChristmasFooter />
      </main>
    </div>
  );
};

export default Index;
