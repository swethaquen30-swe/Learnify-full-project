import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Plus,
  X,
} from 'lucide-react';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../contexts/AuthContext';
import {
  createEvent,
  fetchEvents,
  type SchoolEvent,
  type SchoolEventType,
} from '../services/eventsService';
import { getRequestErrorMessage } from '../services/authService';

interface EventFormValues {
  title: string;
  description: string;
  eventDate: string;
  type: SchoolEventType;
}

const initialForm: EventFormValues = {
  title: '',
  description: '',
  eventDate: '',
  type: 'Event',
};

const inputClass =
  'mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100';
const labelClass = 'block text-xs font-semibold text-slate-600';
const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function localDateValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function eventDateKey(event: SchoolEvent): string {
  return event.event_date?.slice(0, 10) ?? '';
}

function dateLabel(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  if (!Number.isFinite(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

function isHoliday(event: SchoolEvent): boolean {
  return event.type?.toLowerCase() === 'holiday';
}

function CalendarPanel({
  events,
  month,
  selectedDate,
  onMonthChange,
  onSelectDate,
}: {
  events: SchoolEvent[];
  month: Date;
  selectedDate: string | null;
  onMonthChange: (month: Date) => void;
  onSelectDate: (date: string | null) => void;
}) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstDayOffset = (new Date(year, monthIndex, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = Array.from({ length: firstDayOffset + daysInMonth }, (_, index) =>
    index < firstDayOffset ? null : index - firstDayOffset + 1,
  );
  const eventsByDate = new Map<string, SchoolEvent[]>();
  for (const event of events) {
    const key = eventDateKey(event);
    if (key) {
      eventsByDate.set(key, [...(eventsByDate.get(key) ?? []), event]);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-slate-900">Calendar</h2>
          <p className="mt-1 text-xs text-slate-500">Select a date to filter the schedule.</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            aria-label="Previous month"
            className="grid size-9 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"
            onClick={() => {
              onMonthChange(new Date(year, monthIndex - 1, 1));
              onSelectDate(null);
            }}
            type="button"
          >
            <ChevronLeft aria-hidden="true" size={17} />
          </button>
          <button
            aria-label="Next month"
            className="grid size-9 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"
            onClick={() => {
              onMonthChange(new Date(year, monthIndex + 1, 1));
              onSelectDate(null);
            }}
            type="button"
          >
            <ChevronRight aria-hidden="true" size={17} />
          </button>
        </div>
      </div>

      <p className="my-5 text-center text-base font-semibold text-slate-800">
        {new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(month)}
      </p>

      <div aria-label="Events calendar" className="grid grid-cols-7 gap-1" role="grid">
        {weekDays.map((day) => (
          <div
            aria-label={day}
            className="py-2 text-center text-[10px] font-semibold uppercase tracking-wide text-slate-400 sm:text-xs"
            key={day}
            role="columnheader"
          >
            {day}
          </div>
        ))}
        {cells.map((day, index) => {
          if (day === null) {
            return <div aria-hidden="true" className="min-h-12" key={`empty-${index}`} />;
          }
          const date = localDateValue(new Date(year, monthIndex, day));
          const dayEvents = eventsByDate.get(date) ?? [];
          const selected = selectedDate === date;
          const dateText = new Intl.DateTimeFormat(undefined, {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          }).format(new Date(year, monthIndex, day));
          return (
            <button
              aria-label={`${dateText}${dayEvents.length ? `, ${dayEvents.length} scheduled` : ''}`}
              aria-pressed={selected}
              className={`flex min-h-12 flex-col items-center justify-center rounded-xl text-sm transition ${
                selected
                  ? 'bg-indigo-600 font-semibold text-white'
                  : dayEvents.length
                    ? 'bg-indigo-50 font-semibold text-indigo-800 hover:bg-indigo-100'
                    : 'text-slate-600 hover:bg-slate-50'
              }`}
              key={date}
              onClick={() => onSelectDate(selected ? null : date)}
              role="gridcell"
              type="button"
            >
              <span>{day}</span>
              {dayEvents.length > 0 && (
                <span aria-hidden="true" className="mt-0.5 flex h-1 gap-0.5">
                  {dayEvents.slice(0, 3).map((event) => (
                    <span
                      className={`size-1 rounded-full ${
                        selected
                          ? 'bg-white'
                          : isHoliday(event)
                            ? 'bg-amber-500'
                            : 'bg-indigo-500'
                      }`}
                      key={event.id}
                    />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-indigo-500" />
          Event
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-amber-500" />
          Holiday
        </span>
        {selectedDate && (
          <button
            className="ml-auto font-semibold text-indigo-600 hover:text-indigo-800"
            onClick={() => onSelectDate(null)}
            type="button"
          >
            Clear date filter
          </button>
        )}
      </div>
    </section>
  );
}

function EventCard({ event }: { event: SchoolEvent }) {
  const holiday = isHoliday(event);
  return (
    <article className={`rounded-2xl border p-4 sm:p-5 ${holiday ? 'border-amber-200 bg-amber-50/40' : 'border-indigo-100 bg-indigo-50/30'}`}>
      <div className="flex items-start gap-3">
        <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${holiday ? 'bg-amber-100 text-amber-700' : 'bg-indigo-100 text-indigo-700'}`}>
          <CalendarDays aria-hidden="true" size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="font-semibold text-slate-900">{event.title || 'Untitled event'}</h3>
            <span className={`role-badge ${holiday ? 'role-badge-other' : 'role-badge-student'}`}>
              {event.type || 'Event'}
            </span>
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <CalendarDays aria-hidden="true" size={13} />
            {event.event_date ? dateLabel(eventDateKey(event)) : 'Date not provided'}
          </p>
          {event.description && (
            <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
              {event.description}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export default function AdminEventsPage() {
  const { session } = useAuth();
  const [events, setEvents] = useState<SchoolEvent[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<EventFormValues>(initialForm);
  const [reloadKey, setReloadKey] = useState(0);
  const [month, setMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError(null);

    fetchEvents(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setEvents(result);
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(getRequestErrorMessage(requestError, 'Could not load upcoming events.'));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadKey]);

  const visibleEvents = useMemo(() => {
    if (!events) {
      return [];
    }
    return selectedDate ? events.filter((event) => eventDateKey(event) === selectedDate) : events;
  }, [events, selectedDate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    setNotice(null);

    const title = form.title.trim();
    if (!title || !form.eventDate) {
      setSubmitError('Enter an event name and date.');
      return;
    }
    if (form.eventDate < localDateValue(new Date())) {
      setSubmitError('Choose today or a future date.');
      return;
    }
    if (!session || session.role !== 'admin') {
      setSubmitError('A signed-in administrator account is required to add an event.');
      return;
    }

    setSubmitting(true);
    try {
      const message = await createEvent({
        title,
        description: form.description.trim(),
        event_date: form.eventDate,
        type: form.type,
        created_by: session.userId,
      });
      setNotice(message);
      setForm(initialForm);
      setShowForm(false);
      setSelectedDate(null);
      setReloadKey((value) => value + 1);
    } catch (requestError: unknown) {
      setSubmitError(getRequestErrorMessage(requestError, 'Could not add this event.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-7">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-indigo-600">Administrator workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.1rem]">
            Events &amp; holidays
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            Plan upcoming school events and holidays in one shared calendar.
          </p>
        </div>
        <button
          className="inline-flex min-h-11 w-fit items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-950"
          onClick={() => {
            if (showForm) {
              setForm(initialForm);
            }
            setShowForm(!showForm);
            setSubmitError(null);
          }}
          type="button"
        >
          {showForm ? <X aria-hidden="true" size={17} /> : <Plus aria-hidden="true" size={17} />}
          {showForm ? 'Close form' : 'Add event'}
        </button>
      </section>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
          {notice}
        </div>
      )}

      {showForm && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5">
            <h2 className="font-semibold text-slate-900">Add an event or holiday</h2>
            <p className="mt-1 text-xs text-slate-500">This will be added to the shared Learnify schedule.</p>
          </div>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <label className={`${labelClass} sm:col-span-2`}>
                Title
                <input
                  className={inputClass}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  required
                  value={form.title}
                />
              </label>
              <label className={labelClass}>
                Type
                <select
                  className={inputClass}
                  onChange={(event) =>
                    setForm({ ...form, type: event.target.value === 'Holiday' ? 'Holiday' : 'Event' })
                  }
                  value={form.type}
                >
                  <option value="Event">Event</option>
                  <option value="Holiday">Holiday</option>
                </select>
              </label>
              <label className={labelClass}>
                Date
                <input
                  className={inputClass}
                  min={localDateValue(new Date())}
                  onChange={(event) => setForm({ ...form, eventDate: event.target.value })}
                  required
                  type="date"
                  value={form.eventDate}
                />
              </label>
            </div>
            <label className={labelClass}>
              Description <span className="font-normal text-slate-400">(optional)</span>
              <textarea
                className={`${inputClass} min-h-24 resize-y py-3`}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                rows={3}
                value={form.description}
              />
            </label>
            {submitError && (
              <p className="rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700" role="alert">
                {submitError}
              </p>
            )}
            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
              <button
                className="min-h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                disabled={submitting}
                onClick={() => {
                  setShowForm(false);
                  setForm(initialForm);
                  setSubmitError(null);
                }}
                type="button"
              >
                Cancel
              </button>
              <button
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={submitting}
                type="submit"
              >
                {submitting && <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />}
                {submitting ? 'Saving…' : 'Add to schedule'}
              </button>
            </div>
          </form>
        </section>
      )}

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

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(320px,0.8fr)_minmax(0,1.2fr)]">
        <CalendarPanel
          events={events ?? []}
          month={month}
          onMonthChange={setMonth}
          onSelectDate={setSelectedDate}
          selectedDate={selectedDate}
        />
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="font-semibold text-slate-900">
                {selectedDate ? `Events on ${dateLabel(selectedDate)}` : 'Upcoming schedule'}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {events ? `${visibleEvents.length} shown · ${events.length} upcoming` : 'Upcoming events and holidays'}
              </p>
            </div>
            {selectedDate && (
              <button
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                onClick={() => setSelectedDate(null)}
                type="button"
              >
                View all
              </button>
            )}
          </div>

          {loading && !events ? (
            <div className="flex min-h-44 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white text-sm text-slate-500" role="status">
              <LoaderCircle aria-hidden="true" className="animate-spin text-indigo-600" size={18} />
              Loading upcoming schedule…
            </div>
          ) : !events ? (
            <EmptyState
              icon={CalendarDays}
              title="Schedule unavailable"
              description="Check the Learnify API connection and try again."
            />
          ) : visibleEvents.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title={selectedDate ? 'No events on this date' : 'No upcoming events'}
              description={
                selectedDate
                  ? 'Choose another marked date or view the full upcoming schedule.'
                  : 'New events and holidays will appear here after they are added.'
              }
            />
          ) : (
            <div className="space-y-3">
              {visibleEvents.map((event) => (
                <EventCard event={event} key={event.id} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
