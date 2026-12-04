import { useEffect, useState } from 'react';
import {
  Bell,
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  FilePlus,
  FileText,
  ListTodo,
  Moon,
  RefreshCcw,
  Search,
  Sparkles,
  ShieldCheck,
  Sun,
  ShieldAlert,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
  Workflow,
  MoreHorizontal,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { canAccessOperations, useAuth } from '../features/auth/auth-context';
import {
  loadDashboard,
  type DashboardData,
} from '../features/dashboard/dashboard.service';
import { setCurrentContext } from '../features/copilot/copilot-context.store';
import { useTheme } from '../theme/ThemeProvider';
import MiniDonutChart from '../components/charts/MiniDonutChart';
import MiniLineChart from '../components/charts/MiniLineChart';
import InsurNexRobot from '../components/InsurNexRobot';
import CopperIcon from '../components/CopperIcon';
import OnboardingChecklist from '../features/onboarding/OnboardingChecklist';
import AdsSlideshow from '../features/admin/AdsSlideshow';
import { usePlatformSettings } from '../features/admin/PlatformSettingsProvider';
import type { PlatformFeatureKey } from '../features/admin/platform-settings.service';
import { usePlanFeatures } from '../features/subscription/PlanFeaturesProvider';
import { getDashboardRoleAccess } from '../features/dashboard/dashboard-access.policy.js';

const empty: DashboardData = {
  clients: null,
  activePolicies: null,
  openClaims: null,
  renewals: [],
  tasks: [],
  notificationCount: 0,
};

const priorityLabels: Record<string, string> = {
  low: 'منخفضة',
  medium: 'متوسطة',
  high: 'عالية',
  urgent: 'عاجلة',
};

const priorityTone: Record<string, string> = {
  low: 'tone-success',
  medium: 'tone-primary',
  high: 'tone-warning',
  urgent: 'tone-danger',
};

const INTERNAL_DISPLAY_NAMES = new Set([
  'admin', 'broker', 'claims', 'client', 'clients', 'default', 'finance', 'lead',
  'leads', 'owner', 'platform-admin', 'platform_admin', 'sales', 'staff', 'unknown',
  'user', 'users',
]);

const roleLabels: Record<string, string> = {
  owner: 'مالك المؤسسة',
  admin: 'مسؤول المؤسسة',
  broker: 'وسيط تأمين',
  sales: 'فريق المبيعات',
  claims: 'فريق المطالبات',
  finance: 'الإدارة المالية',
  staff: 'عضو الفريق',
};

const shortcuts: { to: string; label: string; Icon: LucideIcon; tone: string; feature: PlatformFeatureKey | null }[] = [
  { to: '/clients', label: 'العملاء', Icon: Users, tone: '', feature: 'clients' },
  { to: '/policies', label: 'الوثائق', Icon: FileText, tone: 'tone-cyan', feature: 'policies' },
  { to: '/claims', label: 'المطالبات', Icon: ShieldAlert, tone: 'tone-success', feature: 'claims' },
  { to: '/renewals', label: 'التجديدات', Icon: RefreshCcw, tone: 'tone-warning', feature: 'renewals' },
  { to: '/tasks', label: 'المهام', Icon: ListTodo, tone: '', feature: 'tasks' },
  { to: '/insurers', label: 'الشركات', Icon: Building2, tone: 'tone-cyan', feature: 'insurers' },
  { to: '/operations', label: 'العمليات', Icon: Workflow, tone: 'tone-cyan', feature: 'operations' },
  { to: '/finance', label: 'المالية', Icon: Wallet, tone: 'tone-success', feature: 'finance' },
  { to: '/more', label: 'المزيد', Icon: MoreHorizontal, tone: 'tone-purple', feature: null },
];

export default function DashboardPage() {
  const { profile } = useAuth();
  const { settings } = usePlatformSettings();
  const { features: planFeatures } = usePlanFeatures();
  const roleAccess = getDashboardRoleAccess(profile?.role);
  const visibleShortcuts = shortcuts.filter((item) => {
    if (!item.feature || !settings.features[item.feature] || !planFeatures[item.feature]) return !item.feature;
    if (item.feature === 'clients') return roleAccess.clients;
    if (item.feature === 'policies' || item.feature === 'renewals') return roleAccess.policies;
    if (item.feature === 'claims') return roleAccess.claims;
    if (item.feature === 'operations') return canAccessOperations(profile?.role);
    return true;
  });
  const { resolvedTheme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [data, setData] = useState(empty);
  const [loading, setLoading] = useState(true);
  const showClientMetric = Boolean(settings.features.clients && planFeatures.clients && data.clients !== null);
  const showPolicyMetric = Boolean(settings.features.policies && planFeatures.policies && data.activePolicies !== null);
  const showClaimsMetric = Boolean(settings.features.claims && planFeatures.claims && data.openClaims !== null);
  const showRenewalMetric = Boolean(settings.features.renewals && planFeatures.renewals && data.activePolicies !== null);
  const copilotStats = {
    ...(data.clients !== null ? { totalClients: data.clients } : {}),
    ...(data.activePolicies !== null ? { activePolicies: data.activePolicies } : {}),
    ...(data.openClaims !== null ? { openClaims: data.openClaims } : {}),
    ...(data.activePolicies !== null ? { upcomingRenewals: data.renewals.length } : {}),
  };

  useEffect(() => {
    if (!profile) return;
    loadDashboard(profile.organizationId, profile.role)
      .then(setData)
      .finally(() => setLoading(false));
  }, [profile]);

  // Copilot context
  useEffect(() => {
    if (!profile) return;
    setCurrentContext({
      page: 'dashboard',
      stats: copilotStats,
      tasks: data.tasks.slice(0, 15).map((t) => ({
        title: t.title,
        status: t.status,
        priority: t.priority,
        dueDate: t.dueDate,
      })),
      renewals: data.renewals.slice(0, 15).map((r) => ({
        policyNumber: r.policyNumber,
        clientName: r.clientName,
        insurerName: r.insurerName,
        line: r.line || '',
        expiryDate: r.expiryDate,
        premium: r.premium || 0,
        daysLeft: r.daysLeft,
        currency: r.currency || 'EGP',
      })),
      notes: 'The broker is on the main dashboard.',
    });
  }, [data, profile]);

  const nameCandidate = profile?.displayName?.trim().split(/\s+/)[0];
  const normalizedName = nameCandidate?.toLowerCase().replace(/\s+/g, '-');
  const firstName = nameCandidate && normalizedName && !INTERNAL_DISPLAY_NAMES.has(normalizedName)
    ? nameCandidate
    : 'بك';
  const roleLabel = profile?.role ? roleLabels[profile.role] ?? 'مستخدم' : 'مستخدم';

  const clientsPct = data.clients === null ? 0 : Math.min(
    100,
    Math.max(15, (data.clients / Math.max(data.clients, 10)) * 100),
  );
  const policiesPct = data.activePolicies === null ? 0 : Math.min(
    100,
    Math.max(15, (data.activePolicies / Math.max(data.activePolicies, 10)) * 100),
  );

  const nearestRenewalDays =
    data.renewals.length > 0
      ? Math.min(...data.renewals.map((r) => r.daysLeft))
      : null;

  const clientSegments = data.clients === null ? [] : [
    { label: 'عملاء نشطون', value: Math.max(data.clients - 1, 0), color: '#10b981' },
    { label: 'عملاء جدد', value: 1, color: '#1E4272' },
  ];
  if (data.clients === 0) {
    clientSegments[0].value = 0;
    clientSegments[1].value = 0;
  }

  const renewalTrend = data.renewals
    .slice(0, 8)
    .map((renewal) => Math.max(renewal.daysLeft, 0));

  const askCopilot = () => {
    navigate('/copilot', {
      state: {
        context: {
          page: 'dashboard',
          stats: copilotStats,
          notes: 'The broker is on the main dashboard.',
        },
      },
    });
  };

  return (
    <main className="mobile-page insurnex-dashboard-page" dir="rtl">
      <div className="inx-container">
        {/* HEADER */}
        <header
          className="inx-dashboard-header"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            padding: '4px 0 14px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <span className="eyebrow">InsurNex Workspace</span>
            <h2 style={{ margin: '2px 0 4px', fontSize: 20, color: 'var(--inx-text)' }}>
              أهلاً {firstName}
            </h2>
            <small style={{ color: 'var(--inx-muted)', fontSize: 12 }}>
              {roleLabel}
            </small>
          </div>

          <div className="inx-header-circular">
            <button
              type="button"
              className="inx-circle-btn"
              onClick={toggleTheme}
              title={resolvedTheme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
            >
              {resolvedTheme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            {showPolicyMetric && (
              <Link to="/policies" className="inx-circle-btn" title="بحث سريع">
                <Search size={17} />
              </Link>
            )}
            {(settings.features.copilot && planFeatures.copilot) && (
              <button
                type="button"
                className="inx-circle-btn filled"
                onClick={askCopilot}
                title="اسأل InsurNex"
              >
                <InsurNexRobot size={25} className="inx-robot-icon" />
              </button>
            )}
            {(settings.features.notifications && planFeatures.notifications) && (
              <Link to="/notifications" className="inx-circle-btn" title="الإشعارات">
                <Bell size={17} />
                {data.notificationCount > 0 && (
                  <span className="badge">
                    {Math.min(data.notificationCount, 99)}
                  </span>
                )}
              </Link>
            )}
          </div>
        </header>

        {/* Ads are enabled and placed from the admin control center. */}
        {settings.advertising.enabled && settings.advertising.dashboard && (
          <div style={{ marginBottom: 14 }}><AdsSlideshow /></div>
        )}

        {/* SCOPE ROW */}
        <div className="inx-scope-row inx-dashboard-scope-row" style={{ marginBottom: 14 }}>
          <span className="inx-scope-pill">
            <ShieldCheck size={14} />
            {roleLabel}
          </span>
          {(settings.features.notifications && planFeatures.notifications) && (
            <span className="inx-chip-emphasis">
              <Bell size={13} />
              {data.notificationCount > 0
                ? `${data.notificationCount} إشعارات`
                : 'لا إشعارات'}
            </span>
          )}
          {(settings.features.tasks && planFeatures.tasks) && <Link to="/tasks" className="inx-scope-pill"><ListTodo size={14} />{data.tasks.length} مهام</Link>}
        </div>

        <section className="inx-dashboard-kpis" aria-label="مؤشرات لوحة التحكم">
          {showClientMetric && (
            <Link to="/clients" className="inx-dashboard-kpi">
              <span className="inx-dashboard-kpi-icon"><CopperIcon Icon={Users} size={21} /></span>
              <span className="inx-dashboard-kpi-copy"><small>إجمالي العملاء</small><strong>{loading ? '…' : data.clients}</strong></span>
            </Link>
          )}
          {showPolicyMetric && (
            <Link to="/policies" className="inx-dashboard-kpi">
              <span className="inx-dashboard-kpi-icon"><CopperIcon Icon={FileText} size={21} /></span>
              <span className="inx-dashboard-kpi-copy"><small>الوثائق السارية</small><strong>{loading ? '…' : data.activePolicies}</strong></span>
            </Link>
          )}
          {showClaimsMetric && (
            <Link to="/claims" className="inx-dashboard-kpi">
              <span className="inx-dashboard-kpi-icon"><CopperIcon Icon={ShieldAlert} size={21} /></span>
              <span className="inx-dashboard-kpi-copy"><small>المطالبات المفتوحة</small><strong>{loading ? '…' : data.openClaims}</strong></span>
            </Link>
          )}
          {showRenewalMetric && (
            <Link to="/renewals" className="inx-dashboard-kpi">
              <span className="inx-dashboard-kpi-icon"><CopperIcon Icon={CalendarDays} size={21} /></span>
              <span className="inx-dashboard-kpi-copy"><small>التجديدات القادمة</small><strong>{loading ? '…' : data.renewals.length}</strong></span>
            </Link>
          )}
        </section>

        {/* ONBOARDING CHECKLIST */}
        {data.clients !== null && data.activePolicies !== null && ((settings.features.clients && planFeatures.clients) || (settings.features.policies && planFeatures.policies)) && (
          <OnboardingChecklist
            clientsCount={showClientMetric ? (data.clients ?? 0) : 0}
            policiesCount={showPolicyMetric ? (data.activePolicies ?? 0) : 0}
          />
        )}

        {settings.features.copilot && planFeatures.copilot && (
          <Link to="/copilot" className="inx-insurtech-ai-promo">
            <span className="inx-robot-stage" aria-hidden="true">
              <InsurNexRobot size={104} />
            </span>
            <span className="inx-insurtech-ai-copy">
              <span className="inx-insurtech-ai-eyebrow">
                <Sparkles size={13} aria-hidden="true" /> INSURNEX AI
                <span className="inx-insurtech-live"><i /> مباشر</span>
              </span>
              <strong>مساعدك الذكي لإدارة التأمين</strong>
              <small>افهم محفظتك بسرعة، واكتشف الخطوة التالية لفريقك.</small>
              <span className="inx-insurtech-secure">
                <ShieldCheck size={13} aria-hidden="true" /> يعمل ضمن بيانات مؤسستك
              </span>
            </span>
            <span className="inx-insurtech-ai-arrow" aria-hidden="true"><ArrowLeft size={18} /></span>
          </Link>
        )}

        {/* SHORTCUTS */}
        <div className="inx-shortcut-row inx-shortcut-carousel inx-dashboard-shortcuts" style={{ marginBottom: 18 }}>
          <div className="inx-shortcut-track">
            <div className="inx-shortcut-sequence" role="group" aria-label="اختصارات InsurNex">
              {visibleShortcuts.map(({ to, label, Icon, tone }) => (
                <Link key={to} to={to} className="inx-shortcut-card">
                  <span className={`inx-3d-icon ${tone} inx-animated-icon`}><CopperIcon Icon={Icon} size={20} /></span>
                  <span className="label">{label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* HERO PANEL */}
        <section className="inx-hero-panel inx-dashboard-hero" style={{ marginBottom: 18 }}>
          <div className="hero-head">
            <div className="title-group">
              <span className="dot" />
              <Sparkles className="inx-animated-icon" size={16} aria-hidden="true" />
              <span>لوحة الأداء</span>
            </div>
            <div className="actions">
              {showPolicyMetric && <Link to="/policies">الوثائق</Link>}
            </div>
          </div>

          <div className="hero-body inx-dashboard-hero-body" style={{ gridTemplateColumns: showClientMetric && showPolicyMetric ? "repeat(2, minmax(0, 1fr))" : "1fr" }}>
            {showClientMetric && (
              <div className="hero-column" style={{ textAlign: 'right' }}>
                <div className="metric">
                  {data.clients}
                  <small>عميل</small>
                </div>
                <div className="metric-label">إجمالي العملاء</div>
                <div className="hero-bar">
                  <span style={{ width: `${clientsPct}%` }} />
                </div>
                <div className="metric-delta">
                  {Math.round(clientsPct)}% من الهدف
                </div>
              </div>
            )}

            {showPolicyMetric && (
              <div className="hero-column" style={{ textAlign: 'right' }}>
                <div className="metric">
                  {data.activePolicies}
                  <small>وثيقة</small>
                </div>
                <div className="metric-label">وثائق نشطة</div>
                <div className="hero-bar">
                  <span style={{ width: `${policiesPct}%` }} />
                </div>
                <div className="metric-delta">
                  {Math.round(policiesPct)}% من الهدف
                </div>
              </div>
            )}
          </div>

          <div className="hero-foot">
            <span className="info">
              <CheckCircle2 size={13} />
              آخر تحديث: {loading ? 'جاري...' : 'الآن'}
            </span>
            {showRenewalMetric && (
              <span className="info">
                <CalendarDays size={13} />
                {nearestRenewalDays === null
                  ? 'لا تجديدات قريبة'
                  : nearestRenewalDays < 0
                  ? 'يوجد تجديد متأخر'
                  : `أقرب تجديد: ${nearestRenewalDays} يوم`}
              </span>
            )}
          </div>

          <div className="hero-foot" style={{ borderTop: 'none', paddingTop: 0 }}>
            {showClaimsMetric && (
              <span className="info">
                <TrendingUp size={13} />
                {data.openClaims} مطالبات مفتوحة
              </span>
            )}
            {(settings.features.finance && planFeatures.finance) && <Link to="/finance" className="hero-cta"><Wallet size={14} />المالية<span>←</span></Link>}
          </div>
        </section>

        {/* CHARTS ROW */}
        {(showClientMetric || showRenewalMetric) && (
          <div
            className="inx-dashboard-charts"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 12,
              marginBottom: 18,
            }}
          >
            {showClientMetric && (
              <article className="inx-chart-card">
                <div className="chart-head">
                  <span className="label">توزيع العملاء</span>
                  <span className="value">{data.clients}</span>
                </div>
                <div
                  className="inx-dashboard-donut"
                  style={{
                    display: 'flex',
                    gap: 14,
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                  }}
                >
                  <MiniDonutChart
                    segments={clientSegments}
                    size={110}
                    thickness={14}
                    centerValue={String(data.clients)}
                    centerLabel="إجمالي"
                  />
                  <div className="inx-donut-legend inx-dashboard-donut-legend" style={{ flex: 1, minWidth: 120 }}>
                    {clientSegments.map((s) => (
                      <div className="legend-row" key={s.label}>
                        <span className="dot" style={{ background: s.color }} />
                        <span className="legend-label">{s.label}</span>
                        <span className="legend-value">{s.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            )}

            {showRenewalMetric && (
              <article className="inx-chart-card">
                <div className="chart-head">
                  <span className="label">مواعيد التجديد القادمة</span>
                  <span className="delta up">الأقرب أولاً</span>
                </div>
                {renewalTrend.length > 0 ? (
                  <div style={{ color: 'var(--inx-blue)' }}>
                    <MiniLineChart
                      data={renewalTrend}
                      height={80}
                      color="var(--inx-blue)"
                      fillColor="rgba(30, 66, 114, 0.12)"
                    />
                  </div>
                ) : (
                  <div className="metric-delta">لا توجد تجديدات قريبة للعرض</div>
                )}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 11,
                    color: 'var(--inx-muted)',
                  }}
                >
                  <span>أقرب 8 وثائق</span>
                  <span>{data.renewals.length} عميل</span>
                </div>
              </article>
            )}
          </div>
        )}

        {(settings.features.tasks && planFeatures.tasks) && (
          <>
        {/* TASKS SECTION */}
        <div className="inx-section-head">
          <h2>المهام القادمة</h2>
          <Link to="/tasks" className="inx-section-link">
            عرض الكل ←
          </Link>
        </div>

        {loading ? (
          <div className="inx-empty">جاري التحميل...</div>
        ) : data.tasks.length === 0 ? (
          <div className="inx-empty">
            <ListTodo size={28} />
            <b>لا توجد مهام قادمة</b>
          </div>
        ) : (
          <ul className="inx-list inx-dashboard-list" style={{ marginBottom: 18 }}>
            {data.tasks.slice(0, 5).map((t) => (
              <li key={t.id}>
                <Link to="/tasks" className="inx-list-item">
                  <span
                    className={`inx-icon-circle ${
                      priorityTone[t.priority] || 'tone-primary'
                    }`}
                  >
                    <ListTodo size={16} />
                  </span>
                  <div className="inx-list-copy">
                    <b>{t.title}</b>
                    <small>
                      {t.dueDate || 'بدون تاريخ'} ·{' '}
                      {priorityLabels[t.priority] || t.priority}
                    </small>
                  </div>
                  <span style={{ color: 'var(--inx-muted)', fontSize: 16 }}>←</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
          </>
        )}

        {showRenewalMetric && (
          <>
        {/* RENEWALS SECTION */}
        <div className="inx-section-head">
          <h2>أقرب التجديدات</h2>
          <Link to="/renewals" className="inx-section-link">
            عرض الكل ←
          </Link>
        </div>

        {loading ? (
          <div className="inx-empty">جاري التحميل...</div>
        ) : data.renewals.length === 0 ? (
          <div className="inx-empty">
            <RefreshCcw size={28} />
            <b>لا توجد تجديدات قريبة</b>
          </div>
        ) : (
          <ul className="inx-list inx-dashboard-list" style={{ marginBottom: 18 }}>
            {data.renewals.slice(0, 5).map((r) => (
              <li key={r.id}>
                <Link to="/renewals" className="inx-list-item">
                  <span
                    className={`inx-icon-circle ${
                      r.daysLeft <= 7 ? 'tone-danger' : 'tone-warning'
                    }`}
                  >
                    <RefreshCcw size={16} />
                  </span>
                  <div className="inx-list-copy">
                    <b>{r.clientName}</b>
                    <small>
                      {r.policyNumber} ·{' '}
                      {r.daysLeft < 0
                        ? 'منتهية'
                        : `متبقي ${r.daysLeft} يوم`}
                    </small>
                  </div>
                  <span style={{ color: 'var(--inx-muted)', fontSize: 16 }}>←</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
          </>
        )}

        {(showClientMetric || showPolicyMetric || showClaimsMetric || (settings.features.tasks && planFeatures.tasks)) && (
          <>
          {/* QUICK ACTIONS */}
          <div className="inx-section-head">
            <h2>إجراءات سريعة</h2>
          </div>
          <div
            className="inx-dashboard-quick-actions"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: 10,
            }}
          >
            {showClientMetric && <Link to="/clients" className="inx-shortcut-card"><span className="inx-3d-icon sm inx-animated-icon"><UserPlus size={18} aria-hidden="true" /></span><span className="label">إضافة عميل</span></Link>}
            {showPolicyMetric && <Link to="/policies" className="inx-shortcut-card"><span className="inx-3d-icon sm tone-cyan inx-animated-icon"><FilePlus size={18} aria-hidden="true" /></span><span className="label">إضافة وثيقة</span></Link>}
            {showClaimsMetric && <Link to="/claims" className="inx-shortcut-card"><span className="inx-3d-icon sm tone-success inx-animated-icon"><ShieldAlert size={18} aria-hidden="true" /></span><span className="label">إضافة مطالبة</span></Link>}
            {(settings.features.tasks && planFeatures.tasks) && <Link to="/tasks" className="inx-shortcut-card"><span className="inx-3d-icon sm tone-warning inx-animated-icon"><CheckCircle2 size={18} aria-hidden="true" /></span><span className="label">إضافة مهمة</span></Link>}
          </div>
          </>
        )}
      </div>
    </main>
  );
}

