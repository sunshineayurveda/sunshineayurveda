import React, { useMemo, useState } from 'react';
import { Bell, Check, ExternalLink, Pin, X } from 'lucide-react';
import type { ClinicNotification, Lang, NotificationCategory } from '../types';
import {
  getBrowserNotificationPermission,
  requestBrowserNotificationPermission,
} from '../utils/notificationsHelper';
import { useBackButtonModal } from '../utils/useBackButtonModal';

const CATEGORY_LABELS: Record<NotificationCategory, { gu: string; en: string; hi: string }> = {
  opd: { gu: 'OPD સૂચના', en: 'OPD Notice', hi: 'OPD सूचना' },
  health: { gu: 'સ્વાસ્થ્ય ટીપ', en: 'Health Tip', hi: 'स्वास्थ्य टिप' },
  camp: { gu: 'કેમ્પ & જાહેરાત', en: 'Camp & Update', hi: 'कैंप और अपडेट' },
  festival: { gu: 'શુભેચ્છા & તહેવાર', en: 'Festival Wishes', hi: 'त्यौहार शुभकामनाएं' },
};

function formatNotifTimestamp(ts: number, lang: Lang): string {
  try {
    const locale = lang === 'gu' ? 'gu-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return new Date(ts).toLocaleDateString();
  }
}

interface ClinicNotificationsBellProps {
  lang: Lang;
  notifications: ClinicNotification[];
  seenIds: Set<string>;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onMarkAllSeen: () => void;
}

export const ClinicNotificationsBell: React.FC<ClinicNotificationsBellProps> = ({
  lang,
  notifications,
  seenIds,
  isOpen,
  onOpenChange,
  onMarkAllSeen,
}) => {
  useBackButtonModal(isOpen, () => onOpenChange(false));

  const [browserPerm, setBrowserPerm] = useState<NotificationPermission | 'unsupported'>(() =>
    getBrowserNotificationPermission()
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !seenIds.has(n.id)).length,
    [notifications, seenIds]
  );

  const handleOpen = () => {
    onOpenChange(true);
    if (unreadCount > 0) {
      onMarkAllSeen();
    }
  };

  const handleEnableBrowserAlerts = async () => {
    const res = await requestBrowserNotificationPermission();
    setBrowserPerm(res);
  };

  const handleActionClick = (actionUrl: string) => {
    if (!actionUrl) return;
    if (actionUrl.startsWith('#')) {
      onOpenChange(false);
      const targetId = actionUrl.slice(1);
      window.setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    }
  };

  const bellAria =
    lang === 'en'
      ? `Clinic updates (${unreadCount} unread)`
      : lang === 'hi'
        ? `क्लिनिक सूचनाएं (${unreadCount} नई)`
        : `ક્લિનિક સૂચનાઓ (${unreadCount} નવી)`;

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        aria-label={bellAria}
        aria-expanded={isOpen}
        className="relative inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#d6ccb4] bg-[#fffcf6] px-2.5 text-[#143f34] transition-colors hover:border-[#155340] hover:bg-[#f6f1e5] sm:min-h-[42px] sm:min-w-[42px]"
      >
        <Bell className="h-4 w-4 shrink-0 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="ml-1 inline-flex min-w-[18px] items-center justify-center rounded-full bg-[#a95512] px-1.5 py-0.5 text-[11px] font-bold leading-none text-white tabular-nums">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 p-3 pt-14 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="clinic-notifs-modal-title"
          onClick={() => onOpenChange(false)}
        >
          <div
            className="modal-enter relative flex max-h-[82vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#e5dac2] bg-[#fffcf6] text-[#143f34]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[#eadfca] bg-white px-5 py-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#8c440e]">Sunshine Ayurveda</p>
                <h2
                  id="clinic-notifs-modal-title"
                  className="mt-0.5 font-display text-lg font-bold text-[#143f34] sm:text-xl"
                >
                  {lang === 'en'
                    ? 'Clinic Updates & Notices'
                    : lang === 'hi'
                      ? 'क्लिनिक सूचनाएं और अपडेट'
                      : 'ક્લિનિક સૂચનાઓ & અપડેટ્સ'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close notifications"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e5dac2] bg-[#fffcf6] text-[#143f34] hover:bg-[#f6f1e5]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Optional browser alert toggle bar */}
            {browserPerm !== 'unsupported' && browserPerm !== 'denied' && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eadfca] bg-[#f8f4ea] px-5 py-2.5 text-xs">
                <span className="text-[#3f594e]">
                  {browserPerm === 'granted'
                    ? lang === 'en'
                      ? 'Live browser alerts are active while visiting.'
                      : lang === 'hi'
                        ? 'वेबसाइट खुले रहने पर लाइव अलर्ट चालू हैं।'
                        : 'વેબસાઇટ ચાલુ હોય ત્યારે લાઇવ એલર્ટ સક્રિય છે.'
                    : lang === 'en'
                      ? 'Get instant alerts for OPD & camp updates.'
                      : lang === 'hi'
                        ? 'OPD और कैंप अपडेट के तुरंत अलर्ट पाएं।'
                        : 'OPD અને કેમ્પ અપડેટના તુરંત એલર્ટ મેળવો.'}
                </span>
                {browserPerm === 'granted' ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#155340]">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    {lang === 'en' ? 'Active' : lang === 'hi' ? 'चालू' : 'ચાલુ'}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleEnableBrowserAlerts}
                    className="rounded-lg border border-[#155340] bg-white px-2.5 py-1 text-xs font-semibold text-[#155340] hover:bg-[#eef7f1]"
                  >
                    {lang === 'en'
                      ? 'Allow Alerts'
                      : lang === 'hi'
                        ? 'अलर्ट चालू करें'
                        : 'એલર્ટ ચાલુ કરો'}
                  </button>
                )}
              </div>
            )}

            {/* Notification list */}
            <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
              {notifications.length === 0 ? (
                <div className="rounded-xl border border-[#e5dac2] bg-white p-6 text-center">
                  <Bell className="mx-auto h-7 w-7 text-[#8c440e]/70" aria-hidden="true" />
                  <p className="mt-2.5 text-sm font-semibold text-[#143f34]">
                    {lang === 'en'
                      ? 'No clinic announcements right now'
                      : lang === 'hi'
                        ? 'अभी कोई नई सूचना नहीं है'
                        : 'હાલમાં કોઈ નવી સૂચના નથી'}
                  </p>
                  <p className="mt-1 text-xs text-[#4f675b]">
                    {lang === 'en'
                      ? 'OPD schedules, holiday notices, and health camp updates appear here automatically.'
                      : lang === 'hi'
                        ? 'OPD समय, छुट्टी की सूचना और स्वास्थ्य कैंप की जानकारी यहाँ अपने आप दिखेगी।'
                        : 'OPD સમય, રજાની સૂચના અને હેલ્થ કેમ્પના અપડેટ્સ અહીં આપોઆપ દેખાશે.'}
                  </p>
                </div>
              ) : (
                notifications.map((item) => {
                  const catLabel = CATEGORY_LABELS[item.category]?.[lang] || CATEGORY_LABELS.opd[lang];
                  const isExternal = item.actionUrl.startsWith('https://');
                  const isAnchor = item.actionUrl.startsWith('#');

                  return (
                    <article
                      key={item.id}
                      className="rounded-xl border border-[#e5dac2] bg-white p-4"
                    >
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5a7165] tabular-nums">
                        <span className="font-semibold text-[#8c440e]">{catLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatNotifTimestamp(item.createdAt, lang)}</span>
                        {item.pinned && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 font-semibold text-[#155340]">
                              <Pin className="h-3 w-3" aria-hidden="true" />
                              {lang === 'en' ? 'Pinned' : lang === 'hi' ? 'पिन किया' : 'પિન કરેલ'}
                            </span>
                          </>
                        )}
                      </div>

                      <h3 className="mt-1.5 text-base font-bold leading-snug text-[#143f34]">
                        {item.title}
                      </h3>
                      <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[#355348]">
                        {item.message}
                      </p>

                      {(isAnchor || isExternal) && (
                        <div className="mt-3">
                          {isExternal ? (
                            <a
                              href={item.actionUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#155340] underline underline-offset-4 hover:text-[#103e32]"
                            >
                              {lang === 'en'
                                ? 'Open Details'
                                : lang === 'hi'
                                  ? 'विवरण देखें'
                                  : 'વધુ વિગત જુઓ'}
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleActionClick(item.actionUrl)}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#155340] underline underline-offset-4 hover:text-[#103e32]"
                            >
                              {item.actionUrl === '#book'
                                ? lang === 'en'
                                  ? 'Book Appointment →'
                                  : lang === 'hi'
                                    ? 'अपॉइंटमेंट बुक करें →'
                                    : 'એપોઇન્ટમેન્ટ બુક કરો →'
                                : lang === 'en'
                                  ? 'Go to Section →'
                                  : lang === 'hi'
                                    ? 'सेक्शन देखें →'
                                    : 'વિભાગ જુઓ →'}
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-2 border-t border-[#eadfca] bg-white px-5 py-3">
              <button
                type="button"
                onClick={() => handleActionClick('#book')}
                className="min-h-[40px] rounded-xl bg-[#155340] px-4 py-2 text-xs font-semibold text-white hover:bg-[#103e32]"
              >
                {lang === 'en'
                  ? 'Book OPD Slot'
                  : lang === 'hi'
                    ? 'OPD अपॉइंटमेंट बुक करें'
                    : 'OPD એપોઇન્ટમેન્ટ બુક કરો'}
              </button>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="min-h-[40px] rounded-xl border border-[#d6ccb4] bg-[#fffcf6] px-4 py-2 text-xs font-semibold text-[#143f34] hover:bg-[#f6f1e5]"
              >
                {lang === 'en' ? 'Close' : lang === 'hi' ? 'बंद करें' : 'બંધ કરો'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

interface ClinicPinnedNoticeStripProps {
  lang: Lang;
  notification: ClinicNotification;
  onOpenDrawer: () => void;
  onDismiss: () => void;
}

export const ClinicPinnedNoticeStrip: React.FC<ClinicPinnedNoticeStripProps> = ({
  lang,
  notification,
  onOpenDrawer,
  onDismiss,
}) => {
  return (
    <div
      role="status"
      className="border-b border-[#e5d4b3] bg-[#fdf5e6] px-3.5 py-2 text-[#143f34]"
    >
      <div className="mx-auto flex max-w-[1220px] items-center justify-between gap-2 text-xs sm:text-sm">
        <button
          type="button"
          onClick={onOpenDrawer}
          className="flex min-w-0 flex-1 items-center gap-2 text-left hover:underline"
        >
          <Bell className="h-4 w-4 shrink-0 text-[#a95512]" aria-hidden="true" />
          <span className="min-w-0 truncate">
            <strong className="font-semibold text-[#8c440e]">{notification.title}:</strong>{' '}
            <span className="text-[#355348]">{notification.message}</span>
          </span>
        </button>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenDrawer}
            className="rounded-lg border border-[#d6c29b] bg-white px-2.5 py-1 text-xs font-semibold text-[#8c440e] whitespace-nowrap hover:bg-[#f8edd9]"
          >
            {lang === 'en' ? 'Read' : lang === 'hi' ? 'देखें' : 'વાંચો'}
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label={lang === 'en' ? 'Close notice' : lang === 'hi' ? 'सूचना बंद करें' : 'સૂચના બંધ કરો'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#dfd1b4] bg-white/85 text-[#6b5333] hover:bg-white hover:text-[#143f34]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};

interface ClinicLiveNotifToastProps {
  lang: Lang;
  notification: ClinicNotification;
  onView: () => void;
  onDismiss: () => void;
}

export const ClinicLiveNotifToast: React.FC<ClinicLiveNotifToastProps> = ({
  lang,
  notification,
  onView,
  onDismiss,
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md rounded-2xl border border-[#b8dac3] bg-white p-4 text-[#143f34] shadow-lg sm:left-6 sm:right-auto"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eef7f1] text-[#155340]">
          <Bell className="h-4 w-4" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-[#8c440e]">
            {lang === 'en'
              ? 'New Clinic Update'
              : lang === 'hi'
                ? 'नई क्लिनिक सूचना'
                : 'નવી ક્લિનિક સૂચના'}
          </p>
          <p className="mt-0.5 text-sm font-bold leading-snug text-[#143f34]">
            {notification.title}
          </p>
          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#4f675b]">
            {notification.message}
          </p>
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={onView}
              className="rounded-lg bg-[#155340] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#103e32]"
            >
              {lang === 'en' ? 'Open Notice' : lang === 'hi' ? 'सूचना खोलें' : 'સૂચના જુઓ'}
            </button>
            <button
              type="button"
              onClick={onDismiss}
              className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#5a7165] hover:bg-[#f4efe2]"
            >
              {lang === 'en' ? 'Dismiss' : lang === 'hi' ? 'हटाएं' : 'બંધ'}
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close alert"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#5a7165] hover:bg-[#f4efe2]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
