import { SITE_CONFIG, TrackId } from './siteConfig';

export interface FeedbackPayload {
  trackId: TrackId;
  priorityFocus: 'batch_local' | 'api_mcp';
  contact: string;
  role: string;
  note: string;
  sourcePath: string;
  createdAt: string;
}

export interface TrackMetrics {
  freeRuns: number;
  roadmapClicks: number;
  feedbackSubmits: number;
}

const METRICS_STORAGE_KEY = 'tonggwapass_metrics_v2';
const FEEDBACK_STORAGE_KEY = 'tonggwapass_feedback_v2';

function emptyMetrics(): Record<TrackId, TrackMetrics> {
  return {
    kc_label: { freeRuns: 0, roadmapClicks: 0, feedbackSubmits: 0 },
    mfds_check: { freeRuns: 0, roadmapClicks: 0, feedbackSubmits: 0 },
    fda_mocra: { freeRuns: 0, roadmapClicks: 0, feedbackSubmits: 0 },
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
  eventType: 'free_run' | 'roadmap_click' | 'feedback_submit',
  meta?: Record<string, string | number>
): void {
  if (typeof window === 'undefined') return;
  try {
    const metrics = readLocalMetrics();
    if (eventType === 'free_run') metrics[trackId].freeRuns += 1;
    if (eventType === 'roadmap_click') metrics[trackId].roadmapClicks += 1;
    if (eventType === 'feedback_submit') metrics[trackId].feedbackSubmits += 1;
    window.localStorage.setItem(METRICS_STORAGE_KEY, JSON.stringify(metrics));

    // Optional privacy-first zero-cookie GoatCounter event beacon when configured
    const gc = (window as unknown as { goatcounter?: { count?: (opts: { path: string; title?: string; event?: boolean }) => void } }).goatcounter;
    if (gc && typeof gc.count === 'function') {
      gc.count({
        path: `event/${trackId}/${eventType}`,
        title: `${trackId}:${eventType}`,
        event: true,
      });
    }

    if (SITE_CONFIG.leadWebhookUrl && eventType === 'roadmap_click') {
      void fetch(SITE_CONFIG.leadWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `[통과패스 오픈소스 관심] ${trackId}`,
          _template: 'table',
          _captcha: 'false',
          type: 'oss_interest_click',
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

export async function submitFeedbackLead(
  payload: FeedbackPayload
): Promise<{ delivered: 'webhook' | 'local_saved'; message: string }> {
  trackEvent(payload.trackId, 'feedback_submit', { priorityFocus: payload.priorityFocus });

  if (typeof window !== 'undefined') {
    try {
      const prevRaw = window.localStorage.getItem(FEEDBACK_STORAGE_KEY);
      const prev = prevRaw ? (JSON.parse(prevRaw) as FeedbackPayload[]) : [];
      prev.unshift(payload);
      window.localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(prev.slice(0, 50)));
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
          _subject: `[통과패스 오픈소스 기능제안] ${payload.trackId} (${payload.priorityFocus})`,
          _template: 'table',
          _captcha: 'false',
          ...payload,
        }),
      });
      if (response.ok) {
        return {
          delivered: 'webhook',
          message:
            '기능 제안과 무료 업데이트 알림 신청이 정상 접수되었습니다. 오픈소스 차기 버전 반영 시 안내드리겠습니다.',
        };
      }
    } catch {
      // Fall through to local_saved confirmation
    }
  }

  return {
    delivered: 'local_saved',
    message:
      '기능 제안 내용이 브라우저에 저장되었습니다. 아래 내용 복사를 눌러 GitHub Issues로 바로 전달하실 수도 있습니다.',
  };
}
