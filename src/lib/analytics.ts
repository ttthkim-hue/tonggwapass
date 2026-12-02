import { SITE_CONFIG, TrackId } from './siteConfig';

export interface WaitlistPayload {
  trackId: TrackId;
  planChoice: 'monthly' | 'per_use';
  contact: string;
  role: string;
  note: string;
  sourcePath: string;
  createdAt: string;
}

export interface TrackMetrics {
  freeRuns: number;
  proClicks: number;
  waitlistSubmits: number;
}

const METRICS_STORAGE_KEY = 'tonggwapass_metrics_v1';
const LEADS_STORAGE_KEY = 'tonggwapass_leads_v1';

function emptyMetrics(): Record<TrackId, TrackMetrics> {
  return {
    kc_label: { freeRuns: 0, proClicks: 0, waitlistSubmits: 0 },
    mfds_check: { freeRuns: 0, proClicks: 0, waitlistSubmits: 0 },
    fda_mocra: { freeRuns: 0, proClicks: 0, waitlistSubmits: 0 },
  };
}

export function readLocalMetrics(): Record<TrackId, TrackMetrics> {
  if (typeof window === 'undefined') return emptyMetrics();
  try {
    const raw = window.localStorage.getItem(METRICS_STORAGE_KEY);
    if (!raw) return emptyMetrics();
    const parsed = JSON.parse(raw) as Partial<Record<TrackId, TrackMetrics>>;
    return { ...emptyMetrics(), ...parsed };
  } catch {
    return emptyMetrics();
  }
}

export function trackEvent(
  trackId: TrackId,
  eventType: 'free_run' | 'pro_click' | 'waitlist_submit',
  meta?: Record<string, string | number>
): void {
  if (typeof window === 'undefined') return;
  try {
    const metrics = readLocalMetrics();
    if (eventType === 'free_run') metrics[trackId].freeRuns += 1;
    if (eventType === 'pro_click') metrics[trackId].proClicks += 1;
    if (eventType === 'waitlist_submit') metrics[trackId].waitlistSubmits += 1;
    window.localStorage.setItem(METRICS_STORAGE_KEY, JSON.stringify(metrics));

    if (SITE_CONFIG.leadWebhookUrl && eventType === 'pro_click') {
      void fetch(SITE_CONFIG.leadWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `[통과패스 프로 클릭] ${trackId}`,
          _template: 'table',
          _captcha: 'false',
          type: 'event_click',
          trackId,
          eventType,
          path: window.location.pathname,
          ts: new Date().toISOString(),
          ...meta,
        }),
        keepalive: true,
      }).catch(() => undefined);
    }
  } catch {
    // Storage disabled in private browsing mode
  }
}

export async function submitWaitlistLead(
  payload: WaitlistPayload
): Promise<{ delivered: 'webhook' | 'local_saved'; message: string }> {
  trackEvent(payload.trackId, 'waitlist_submit', { planChoice: payload.planChoice });

  if (typeof window !== 'undefined') {
    try {
      const prevRaw = window.localStorage.getItem(LEADS_STORAGE_KEY);
      const prev = prevRaw ? (JSON.parse(prevRaw) as WaitlistPayload[]) : [];
      prev.unshift(payload);
      window.localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(prev.slice(0, 50)));
    } catch {
      // Ignore quota errors
    }
  }

  if (SITE_CONFIG.leadWebhookUrl) {
    try {
      const response = await fetch(SITE_CONFIG.leadWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `[통과패스 사전신청] ${payload.trackId} (${payload.planChoice})`,
          _template: 'table',
          _captcha: 'false',
          ...payload,
        }),
      });
      if (response.ok) {
        return {
          delivered: 'webhook',
          message: '사전신청이 정상 접수되었습니다. 정식 오픈 즉시 50% 할인 코드를 보내드립니다.',
        };
      }
    } catch {
      // Fall through to local_saved confirmation
    }
  }

  return {
    delivered: 'local_saved',
    message:
      '사전신청 정보가 저장되었습니다. 빠른 1:1 안내를 원하시면 아래 신청 내용 복사 또는 오픈채팅으로 바로 전달해 주세요.',
  };
}
