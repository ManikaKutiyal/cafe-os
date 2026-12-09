import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/admin/AdminLayout';
import Button from '../../components/ui/Button';
import { useNotifications } from '../../hooks/useNotifications';
import { notificationVisualMap } from '../../utils/adminConstants';
import { formatDateTime, formatRelativeTime } from '../../utils/adminFormat';
import {
  IconAlert,
  IconBell,
  IconCheck,
  IconRefresh,
  IconX,
} from '../../components/admin/icons';

const pageSize = 12;

const tabs = [
  { key: 'ALL', label: 'All' },
  { key: 'UNREAD', label: 'Unread' },
  { key: 'ALERTS', label: 'Alerts' },
  { key: 'ACTIVITY', label: 'Activity' },
];

const iconMap = {
  info: IconBell,
  success: IconCheck,
  warning: IconAlert,
  error: IconX,
};

const surfaceStyle = {
  background: 'rgba(255,255,255,0.8)',
  border: '1px solid rgba(206,183,163,0.45)',
  boxShadow: '0 18px 40px rgba(90,55,28,0.06)',
  backdropFilter: 'blur(12px)',
};

function getTabFilters(activeTab) {
  if (activeTab === 'UNREAD') {
    return { type: 'ALL', read: 'UNREAD' };
  }

  return { type: 'ALL', read: 'ALL' };
}

function matchesTab(notification, activeTab) {
  if (activeTab === 'ALERTS') {
    return notification.type === 'warning' || notification.type === 'error';
  }

  if (activeTab === 'ACTIVITY') {
    return notification.type === 'info' || notification.type === 'success';
  }

  return true;
}

function buildActionLabel(notification) {
  if (notification.type === 'error') return 'Resolve';
  if (notification.type === 'warning') return 'View details';
  if (notification.type === 'success') return 'Review';
  return 'Open';
}

function buildDismissLabel(notification) {
  if (notification.isRead) return 'Read';
  if (notification.type === 'success') return 'Archive';
  if (notification.type === 'error') return 'Dismiss';
  if (notification.type === 'warning') return 'Acknowledge';
  return 'Mark as read';
}

function getTypeLabel(notification) {
  if (notification.type === 'error') return 'System Alert';
  if (notification.type === 'warning') return 'Attention';
  if (notification.type === 'success') return 'Update';
  return 'Activity';
}

function extractTitle(notification) {
  const message = String(notification.message || '').trim();
  if (!message) return 'Notification';

  const firstSentence = message.split(/[.!?]/).find(Boolean)?.trim();
  if (firstSentence && firstSentence.length <= 72) return firstSentence;
  if (message.length <= 72) return message;
  return `${message.slice(0, 69).trim()}...`;
}

function extractBody(notification, title) {
  const message = String(notification.message || '').trim();
  if (!message) return 'No additional detail provided.';
  if (message === title) return 'Open this notification to view more context and navigate to the source screen.';

  const remainder = message.replace(title, '').trim().replace(/^[.:,-]\s*/, '');
  if (remainder) return remainder;
  return 'Open this notification to view more context and navigate to the source screen.';
}

function NotificationsEmptyState({ onReset, onRefresh }) {
  return (
    <section
      style={{
        ...surfaceStyle,
        borderRadius: 32,
        minHeight: 320,
        display: 'grid',
        placeItems: 'center',
        padding: '40px 28px',
        background: 'linear-gradient(180deg, rgba(255,255,255,0.94) 0%, rgba(251,247,242,0.98) 100%)',
      }}
    >
      <div style={{ maxWidth: 560, textAlign: 'center' }}>
        <div
          style={{
            width: 92,
            height: 92,
            margin: '0 auto 20px',
            borderRadius: 30,
            background: 'radial-gradient(circle at 30% 30%, rgba(246,192,141,0.48), rgba(198,124,78,0.08))',
            display: 'grid',
            placeItems: 'center',
            fontSize: 42,
          }}
        >
          🔔
        </div>
        <div style={{ fontSize: 32, lineHeight: 1, fontWeight: 900, letterSpacing: '-0.05em', color: '#1d130d', fontFamily: '"Fraunces", Georgia, serif' }}>
          No notifications match this view
        </div>
        <div style={{ marginTop: 14, fontSize: 15, lineHeight: 1.7, color: '#7b5e47' }}>
          Switch tabs, clear the search, or refresh the feed to pull the latest billing, tenant, and platform activity into this workspace.
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginTop: 22 }}>
          <Button variant="ghost" size="sm" onClick={onReset}>
            Reset filters
          </Button>
          <Button size="sm" onClick={onRefresh} leadingIcon={<IconRefresh size={14} />}>
            Refresh feed
          </Button>
        </div>
      </div>
    </section>
  );
}

export default function Notifications() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState('ALL');
  const [query, setQuery] = useState('');
  const { type, read } = getTabFilters(activeTab);
  const {
    notifications,
    stats,
    loading,
    error,
    busyId,
    refresh,
    markAllRead,
    markOneRead,
  } = useNotifications({
    page,
    limit: pageSize,
    type,
    read,
  });

  const filteredNotifications = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return notifications
      .filter((notification) => matchesTab(notification, activeTab))
      .filter((notification) => {
        if (!normalized) return true;

        return [
          notification.message,
          notification.type,
          notification.link,
        ].some((value) => String(value || '').toLowerCase().includes(normalized));
      });
  }, [activeTab, notifications, query]);

  return (
    <AdminLayout>
      <div style={{ width: '100%' }}>
        <section style={{ marginBottom: 22 }}>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#9f6a3c' }}>
            Event Center
          </div>
          <h1 style={{ margin: '10px 0 0', fontSize: 44, lineHeight: 0.98, fontWeight: 700, letterSpacing: '-0.06em', color: '#1d130d', fontFamily: '"Fraunces", Georgia, serif' }}>
            Notifications
          </h1>

          <div
            style={{
              ...surfaceStyle,
              marginTop: 22,
              borderRadius: 22,
              padding: '14px 16px',
              display: 'flex',
              justifyContent: 'space-between',
              gap: 16,
              alignItems: 'center',
              flexWrap: 'wrap',
              background: 'linear-gradient(180deg, rgba(255,255,255,0.88) 0%, rgba(252,249,246,0.92) 100%)',
            }}
          >
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {tabs.map((tab) => {
                const selected = activeTab === tab.key;

                return (
                  <button
                    key={tab.key}
                    onClick={() => {
                      setActiveTab(tab.key);
                      setPage(1);
                    }}
                    style={{
                      minWidth: 86,
                      height: 42,
                      borderRadius: 14,
                      border: selected ? '1px solid rgba(122,63,27,0.24)' : '1px solid transparent',
                      padding: '0 18px',
                      background: selected ? '#321c12' : '#e6e3e0',
                      color: selected ? '#fff7ef' : '#5f4c3f',
                      fontSize: 14,
                      fontWeight: 800,
                      cursor: 'pointer',
                      boxShadow: selected ? '0 10px 24px rgba(74,45,27,0.12)' : 'none',
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => refresh()}
                disabled={loading}
                leadingIcon={<IconRefresh size={14} />}
                style={{ minWidth: 108, background: 'rgba(255,255,255,0.72)' }}
              >
                Refresh
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => markAllRead()}
                disabled={!stats.unread || busyId === 'all'}
                style={{
                  minWidth: 176,
                  background: !stats.unread ? 'rgba(255,255,255,0.52)' : 'rgba(255,247,239,0.94)',
                  color: !stats.unread ? '#bfae9f' : '#7b4a21',
                }}
              >
                {busyId === 'all' ? 'Marking...' : 'Mark all as read'}
              </Button>
            </div>
          </div>
        </section>

        {error ? (
          <section
            style={{
              ...surfaceStyle,
              borderRadius: 28,
              padding: '28px 30px',
              marginBottom: 18,
              background: 'linear-gradient(180deg, rgba(255,255,255,0.96) 0%, rgba(254,242,242,0.98) 100%)',
              display: 'grid',
              gridTemplateColumns: 'auto 1fr auto',
              gap: 18,
              alignItems: 'center',
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 18,
                background: 'rgba(239,68,68,0.1)',
                color: '#dc2626',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <IconAlert size={24} />
            </div>

            <div>
              <div style={{ fontSize: 18, fontWeight: 900, color: '#7f1d1d' }}>
                Notifications are temporarily unavailable
              </div>
              <div style={{ marginTop: 6, fontSize: 14, lineHeight: 1.6, color: '#9f1239' }}>
                {error}
              </div>
            </div>

            <Button size="sm" onClick={() => refresh()} leadingIcon={<IconRefresh size={14} />}>
              Retry
            </Button>
          </section>
        ) : null}

        {!error ? (
          loading ? (
            <section
              style={{
                ...surfaceStyle,
                borderRadius: 28,
                padding: 28,
                color: '#7b5e47',
                fontSize: 14,
              }}
            >
              Loading notifications...
            </section>
          ) : filteredNotifications.length ? (
            <div style={{ display: 'grid', gap: 18 }}>
              {filteredNotifications.map((notification) => {
                const Icon = iconMap[notification.type] || IconBell;
                const visual = notificationVisualMap[notification.type] || notificationVisualMap.info;
                const title = extractTitle(notification);
                const body = extractBody(notification, title);

                return (
                  <article
                    key={notification.id}
                    style={{
                      ...surfaceStyle,
                      display: 'grid',
                      gridTemplateColumns: '4px minmax(0, 1fr)',
                      borderRadius: 30,
                      overflow: 'hidden',
                      background: notification.isRead
                        ? 'linear-gradient(180deg, rgba(255,255,255,0.88) 0%, rgba(252,250,247,0.94) 100%)'
                        : 'linear-gradient(180deg, rgba(255,255,255,0.96) 0%, rgba(254,249,244,0.98) 100%)',
                    }}
                  >
                    <div style={{ background: visual.color, opacity: notification.isRead ? 0.35 : 1 }} />

                    <div style={{ padding: '22px 24px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', gap: 18, minWidth: 0, flex: 1 }}>
                          <div
                            style={{
                              width: 54,
                              height: 54,
                              borderRadius: 18,
                              background: visual.background,
                              color: visual.color,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <Icon size={20} />
                          </div>

                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: '0.06em', textTransform: 'uppercase', color: visual.color }}>
                              {getTypeLabel(notification)}
                            </div>
                            <div style={{ marginTop: 8, fontSize: 18, lineHeight: 1.28, fontWeight: 900, color: '#18110d' }}>
                              {title}
                            </div>
                            <div style={{ marginTop: 10, maxWidth: 840, fontSize: 14, lineHeight: 1.7, color: '#5f4c3f' }}>
                              {body}
                            </div>

                            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
                              {notification.link ? (
                                <Button
                                  size="sm"
                                  onClick={async () => {
                                    await markOneRead(notification, { silent: true });
                                    navigate(notification.link);
                                  }}
                                  style={{
                                    minWidth: 122,
                                    background: '#4a2d1b',
                                    boxShadow: 'none',
                                  }}
                                >
                                  {buildActionLabel(notification)}
                                </Button>
                              ) : null}

                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => markOneRead(notification)}
                                disabled={busyId === notification.id || notification.isRead}
                                style={{
                                  border: 'none',
                                  background: 'transparent',
                                  color: '#6d4d32',
                                  paddingLeft: 8,
                                  paddingRight: 8,
                                }}
                              >
                                {busyId === notification.id ? 'Saving...' : buildDismissLabel(notification)}
                              </Button>
                            </div>

                            {!notification.isRead ? (
                              <div style={{ marginTop: 14, fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#9f6a3c' }}>
                                Unread
                              </div>
                            ) : null}
                          </div>
                        </div>

                        <div style={{ minWidth: 96, textAlign: 'right', fontSize: 13, fontWeight: 700, color: '#6d4d32' }}>
                          {formatRelativeTime(notification.timestamp)}
                          <div style={{ marginTop: 8, fontSize: 11, fontWeight: 500, color: '#9b8a7b' }}>
                            {formatDateTime(notification.timestamp)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <NotificationsEmptyState
              onReset={() => {
                setActiveTab('ALL');
                setQuery('');
              }}
              onRefresh={() => refresh()}
            />
          )
        ) : null}

        {!error ? (
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, alignItems: 'center', flexWrap: 'wrap', marginTop: 18 }}>
            <div style={{ fontSize: 13, color: '#7b5e47' }}>
              Showing {filteredNotifications.length} of {notifications.length} items on page {stats.page} of {stats.pages}
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={stats.page <= 1}
              >
                Previous
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPage((current) => Math.min(stats.pages, current + 1))}
                disabled={stats.page >= stats.pages}
              >
                Next
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </AdminLayout>
  );
}
