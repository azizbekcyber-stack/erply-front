import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { useFactory } from "../context/FactoryContext";
import { Card } from "../components/ui/Card";
import { BrainNetwork } from "../components/dashboard/BrainNetwork";
import { CompassCard } from "../components/dashboard/CompassCard";
import { OpportunityEngine } from "../components/dashboard/OpportunityEngine";
import { Top5Grid } from "../components/dashboard/Top5Grid";
import { AIInsightsPanel } from "../components/dashboard/AIInsightsPanel";
import { PostGameAnalysis } from "../components/dashboard/PostGameAnalysis";
import { WhatIfQuick } from "../components/dashboard/WhatIfQuick";
import { QuickActions } from "../components/dashboard/QuickActions";
import { AlertsPanel } from "../components/dashboard/AlertsPanel";
import { ErrorState } from "../components/ui/data-state";
import { Calendar } from "lucide-react";
import { useAlertsQuery, useKpiSummaryQuery } from "../../api";

export function Dashboard() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { factoryId, factory } = useFactory();

  const kpiQuery = useKpiSummaryQuery(factoryId);
  const alertsQuery = useAlertsQuery(factoryId);

  const greetingName = user?.firstName || user?.fullName || user?.email || "—";

  return (
    <div className="p-8 space-y-6 max-w-[1440px] mx-auto">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-bold text-navy-900 mb-2" style={{ fontFamily: 'Manrope' }}>
            {t("greeting.hello")}, {greetingName} 👋
          </h1>
          <p className="text-text-tertiary">
            {factory ? factory.name : t("greeting.subtitle")}
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-card border border-border-default rounded-[10px] hover:bg-cream-50 transition-colors shadow-[0_1px_2px_0_rgba(11,31,58,0.08)]">
          <Calendar className="w-4 h-4 text-text-secondary" />
          <span className="text-sm font-medium text-navy-900">21-27 aprel</span>
          <svg className="w-4 h-4 text-text-tertiary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {factoryId == null && (
        <Card className="border-warning-100 bg-warning-100/40 text-warning-600">
          No factory selected — pick one in the sidebar to see live KPIs.
        </Card>
      )}

      {kpiQuery.isError && (
        <ErrorState
          title="KPI load failed"
          message={(kpiQuery.error as Error)?.message}
          onRetry={() => void kpiQuery.refetch()}
        />
      )}

      {alertsQuery.isError && (
        <ErrorState
          title="Alerts load failed"
          message={(alertsQuery.error as Error)?.message}
          onRetry={() => void alertsQuery.refetch()}
        />
      )}

      <div className="grid grid-cols-5 gap-6">
        <div className="col-span-3">
          <BrainNetwork />
        </div>
        <div className="col-span-2">
          <CompassCard kpi={kpiQuery.data ?? null} loading={kpiQuery.isLoading} />
        </div>
      </div>

      <AlertsPanel
        alerts={alertsQuery.data ?? []}
        loading={alertsQuery.isLoading}
      />

      <OpportunityEngine />
      <Top5Grid />
      <AIInsightsPanel />

      <div className="grid grid-cols-2 gap-6">
        <PostGameAnalysis />
        <WhatIfQuick />
      </div>

      <QuickActions />
    </div>
  );
}
