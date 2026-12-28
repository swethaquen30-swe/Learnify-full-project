import { useEffect, useState, type FormEvent } from 'react';
import { CalendarClock, Clock3, LoaderCircle, Megaphone, Send } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../contexts/AuthContext';
import {
  createAnnouncement,
  fetchAnnouncements,
  type AnnouncementAudience,
  type AnnouncementRecord,
} from '../services/announcementsService';
import { getRequestErrorMessage } from '../services/authService';

interface AnnouncementFormValues {
  title: string;
  message: string;
  sendTo: AnnouncementAudience;
  scheduleForLater: boolean;
  scheduledAt: string;
}

const initialForm: AnnouncementFormValues = {
  title: '',
  message: '',
  sendTo: 'Both',
  scheduleForLater: false,
  scheduledAt: '',
};

const fieldClass =
  'mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100';
const labelClass = 'block text-xs font-semibold text-slate-600';

function localDateTimeValue(date: Date): string {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

function toApiDateTime(value: string): string {
  const separator = value.indexOf('T');
  if (separator < 1 || separator === value.length - 1) {
    return '';
  }
  const date = value.slice(0, separator);
  const time = value.slice(separator + 1);
  return `${date} ${time.length === 5 ? `${time}:00` : time}`;
}

function parseAudience(value: string): AnnouncementAudience {
  if (value === 'Student' || value === 'Staff') {
    return value;
  }
  return 'Both';
}

function isScheduled(announcement: AnnouncementRecord): boolean {
  return announcement.is_scheduled === true || Number(announcement.is_scheduled) === 1;
}

function AudienceBadge({ audience }: { audience: string }) {
  const normalized = audience.toLowerCase();
  const badge =
    normalized === 'staff'
      ? 'role-badge role-badge-staff'
      : normalized === 'student'
        ? 'role-badge role-badge-student'
        : 'role-badge role-badge-other';
  return <span className={badge}>{audience || 'Audience not specified'}</span>;
}

function AnnouncementCard({ announcement }: { announcement: AnnouncementRecord }) {
  const scheduled = isScheduled(announcement);
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-6">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
          <Megaphone aria-hidden="true" size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold text-slate-900">{announcement.title || 'Untitled announcement'}</h2>
            {scheduled && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-800">
                <Clock3 aria-hidden="true" size={12} />
                Scheduled
              </span>
            )}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
            <AudienceBadge audience={announcement.send_to || ''} />
            {announcement.created_at && (
              <span className="text-xs text-slate-400">Created {announcement.created_at}</span>
            )}
          </div>
        </div>
      </div>
      <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
        {announcement.message || 'No message provided.'}
      </p>
      {scheduled && announcement.scheduled_at && (
        <p className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 text-xs font-medium text-amber-800">
          <CalendarClock aria-hidden="true" size={15} />
          Scheduled for {announcement.scheduled_at}
        </p>
      )}
    </article>
  );
}

export default function AdminAnnouncementsPage() {
  const { session } = useAuth();
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [form, setForm] = useState<AnnouncementFormValues>(initialForm);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError(null);

    fetchAnnouncements(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setAnnouncements(result);
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(getRequestErrorMessage(requestError, 'Could not load announcements.'));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadKey]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    setNotice(null);

    const title = form.title.trim();
    const message = form.message.trim();
    if (!title || !message) {
      setSubmitError('Enter both a title and a message.');
      return;
    }
    if (!session || session.role !== 'admin') {
      setSubmitError('A signed-in administrator account is required to create announcements.');
      return;
    }

    let scheduledAt: string | null = null;
    if (form.scheduleForLater) {
      if (!form.scheduledAt) {
        setSubmitError('Choose a date and time for this announcement.');
        return;
      }
      const scheduledTime = new Date(form.scheduledAt).getTime();
      if (!Number.isFinite(scheduledTime) || scheduledTime <= Date.now()) {
        setSubmitError('The scheduled time must be in the future.');
        return;
      }
      scheduledAt = toApiDateTime(form.scheduledAt);
      if (!scheduledAt) {
        setSubmitError('Choose a valid date and time for this announcement.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const messageFromApi = await createAnnouncement({
        title,
        message,
        send_to: form.sendTo,
        is_scheduled: form.scheduleForLater ? 1 : 0,
        scheduled_at: scheduledAt,
        created_by: session.userId,
      });
      setNotice(form.scheduleForLater ? 'Scheduled announcement saved.' : messageFromApi);
      setForm(initialForm);
      setReloadKey((value) => value + 1);
    } catch (requestError: unknown) {
      setSubmitError(getRequestErrorMessage(requestError, 'Could not save this announcement.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-7">
      <section>
        <p className="text-sm font-semibold text-indigo-600">Administrator workspace</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.1rem]">
          Announcements
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
          Share school updates with students, staff, or both.
        </p>
      </section>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
          {notice}
        </div>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(340px,0.85fr)_minmax(0,1.15fr)]">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-6">
          <div className="mb-5">
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-lg bg-indigo-50 text-indigo-600">
                <Send aria-hidden="true" size={16} />
              </span>
              <h2 className="font-semibold text-slate-900">Create announcement</h2>
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              New messages are saved to the shared Learnify announcements API.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <label className={labelClass}>
              Title
              <input
                className={fieldClass}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                required
                value={form.title}
              />
            </label>
            <label className={labelClass}>
              Message
              <textarea
                className={`${fieldClass} min-h-32 resize-y py-3`}
                onChange={(event) => setForm({ ...form, message: event.target.value })}
                required
                rows={5}
                value={form.message}
              />
            </label>
            <label className={labelClass}>
              Send to
              <select
                className={fieldClass}
                onChange={(event) =>
                  setForm({ ...form, sendTo: parseAudience(event.target.value) })
                }
                value={form.sendTo}
              >
                <option value="Student">Students</option>
                <option value="Staff">Staff</option>
                <option value="Both">Students and staff</option>
              </select>
            </label>

            <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-3.5">
              <input
                checked={form.scheduleForLater}
                className="size-4 accent-indigo-600"
                onChange={(event) =>
                  setForm({
                    ...form,
                    scheduleForLater: event.target.checked,
                    scheduledAt: event.target.checked ? form.scheduledAt : '',
                  })
                }
                type="checkbox"
              />
              <span className="text-sm font-medium text-slate-700">Schedule for later</span>
            </label>

            {form.scheduleForLater && (
              <label className={labelClass}>
                Scheduled date and time
                <input
                  className={fieldClass}
                  min={localDateTimeValue(new Date())}
                  onChange={(event) => setForm({ ...form, scheduledAt: event.target.value })}
                  required
                  type="datetime-local"
                  value={form.scheduledAt}
                />
                <span className="mt-1.5 block text-[11px] font-normal leading-5 text-slate-400">
                  The existing PHP API stores this time; delivery behavior depends on the configured backend.
                </span>
              </label>
            )}

            {submitError && (
              <p className="rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700" role="alert">
                {submitError}
              </p>
            )}

            <button
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={submitting}
              type="submit"
            >
              {submitting ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" size={17} />
              ) : (
                <Send aria-hidden="true" size={16} />
              )}
              {submitting ? 'Saving…' : form.scheduleForLater ? 'Save scheduled announcement' : 'Send announcement'}
            </button>
          </form>
        </section>

        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-semibold text-slate-900">Sent messages</h2>
              <p className="mt-1 text-xs text-slate-500">Most recent announcements appear first.</p>
            </div>
            {announcements && (
              <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-500">
                {announcements.length} total
              </span>
            )}
          </div>

          {loadError && (
            <div className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between" role="alert">
              <p className="text-sm text-rose-700">{loadError}</p>
              <button
                className="min-h-9 w-fit rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                onClick={() => setReloadKey((value) => value + 1)}
                type="button"
              >
                Retry
              </button>
            </div>
          )}

          {loading && !announcements ? (
            <div className="flex min-h-44 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white text-sm text-slate-500" role="status">
              <LoaderCircle aria-hidden="true" className="animate-spin text-indigo-600" size={18} />
              Loading announcements…
            </div>
          ) : !announcements ? (
            <EmptyState
              icon={Megaphone}
              title="Announcements unavailable"
              description="Check the Learnify API connection and try again."
            />
          ) : announcements.length === 0 ? (
            <EmptyState
              icon={Megaphone}
              title="No announcements yet"
              description="New school messages will appear here after they are saved."
            />
          ) : (
            <div className="space-y-3">
              {announcements.map((announcement) => (
                <AnnouncementCard announcement={announcement} key={announcement.id} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
