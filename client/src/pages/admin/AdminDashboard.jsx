import { Store, Zap, TrendingUp, ClipboardList } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import AnalyticsChart from '../../components/admin/AnalyticsChart';
import { DashboardSkeleton, ErrorBanner } from '../../components/admin/SkeletonLoader';
import PageHeader from '../../components/layout/PageHeader';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import MetricCard from '../../components/ui/MetricCard';
import { useDashboardOverview } from '../../hooks/useDashboardOverview';
import { formatMoney } from '../../utils/adminFormat';

export default function AdminDashboard() {
  const {
    analytics,
    billingSummary,
    loading,
    error,
  } = useDashboardOverview();

  return (
    <AdminLayout>
      <PageHeader
        eyebrow="Control Center"
        title="Platform dashboard"
        subtitle="A Super Admin view of revenue, tenant health, feature rollout, and live system activity."
      />

      {loading ? <DashboardSkeleton /> : null}
      {error ? <ErrorBanner message={error} /> : null}

      {!loading && !error && !analytics ? (
        <EmptyState
          title="No platform data yet"
          subtitle="Connect the backend and start creating tenants to unlock live SaaS metrics."
        />
      ) : null}

      {!loading && !error && analytics ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
            <MetricCard
              label="Total tenants"
              value={analytics.totalCafes}
              subtitle="Registered workspaces across the platform"
              accent="#6B3E26"
              icon={<Store size={20} strokeWidth={1.8} />}
              tooltip="The total number of cafe businesses registered on the CafeOS platform. Each tenant represents one independent cafe workspace."
            />
            <MetricCard
              label="Active tenants"
              value={analytics.activeTenants}
              subtitle={`${analytics.suspendedTenants} suspended · ${analytics.expiredTenants} expired`}
              accent="#2D6A4F"
              icon={<Zap size={20} strokeWidth={1.8} />}
              tooltip="Tenants with an 'Active' subscription status. Suspended tenants have been manually paused; expired tenants have passed their billing cycle."
            />
            <MetricCard
              label="Platform MRR"
              value={formatMoney(billingSummary?.mrr || analytics.mrr || 0)}
              trend={billingSummary?.monthlyGrowthPct || 0}
              subtitle="Recurring subscription revenue"
              accent="#4B2E1E"
              icon={<TrendingUp size={20} strokeWidth={1.8} />}
              tooltip="Monthly Recurring Revenue — the total predictable subscription income from all paying tenants. Growth percentage compares to the previous billing cycle."
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 18, marginBottom: 24 }}>
            <AnalyticsChart
              type="bar"
              data={analytics.tenantGrowth}
              dataKey="count"
              title="Tenant growth"
              subtitle="New tenants created across the last 30 days"
              color="#6B3E26"
              tooltip="Shows the number of new cafe tenants that signed up each day over the last 30-day window. Use this to track acquisition velocity."
            />
            <AnalyticsChart
              type="area"
              data={analytics.activityTrend}
              dataKey="count"
              title="Activity volume"
              subtitle="Tracked admin and platform events"
              color="#4B2E1E"
              tooltip="Aggregated count of all admin actions (tenant updates, billing changes, feature flag toggles, etc.) recorded each day."
            />
            <AnalyticsChart
              type="line"
              data={analytics.revenueGrowth}
              dataKey="amount"
              title="Revenue trend"
              subtitle="Estimated MRR progression"
              color="#A67C52"
              valuePrefix="₹"
              tooltip="A line chart showing how monthly recurring revenue has changed over time. Useful for identifying growth or churn trends."
            />
          </div>

          <Card
            title="Recent activity"
            subtitle="The latest admin and system events flowing into the platform."
            tooltip="A live feed of the most recent platform-wide actions — including tenant creation, subscription changes, billing events, and feature flag toggles."
          >
            {analytics.recentLogs?.length ? (
              <div style={{ display: 'grid', gap: 12 }}>
                {analytics.recentLogs.map((log, index) => (
                  <div key={`${log.action}-${index}`} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', paddingBottom: 12, borderBottom: index < analytics.recentLogs.length - 1 ? '1px solid #E0CCBA' : 'none' }}>
                    <div style={{ width: 40, height: 40, borderRadius: 14, background: 'rgba(107, 62, 38, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <ClipboardList size={18} color="#6B3E26" strokeWidth={1.8} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#1B1410' }}>{log.action}</div>
                      <div style={{ marginTop: 4, fontSize: 12, color: '#9C7A60', lineHeight: 1.5 }}>
                        {log.target || log.details}
                      </div>
                    </div>
                    <div style={{ fontSize: 11, color: '#9C7A60', whiteSpace: 'nowrap' }}>
                      {new Date(log.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<ClipboardList size={28} color="#C8B5A4" strokeWidth={1.5} />}
                title="No activity yet"
                subtitle="Recent billing, tenant, and feature events will appear here."
                compact
              />
            )}
          </Card>
        </>
      ) : null}
    </AdminLayout>
  );
}
