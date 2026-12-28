import { useEffect, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  LoaderCircle,
  LockKeyhole,
  Phone,
  RefreshCw,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import ProfileDetail from '../components/ProfileDetail';
import { useAuth } from '../contexts/AuthContext';
import { getRequestErrorMessage } from '../services/authService';
import { fetchStudentProfile, type StudentProfile } from '../services/studentProfileService';

function profileInitials(name: string | null | undefined): string {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  return words.slice(0, 2).map((word) => word.charAt(0).toUpperCase()).join('') || 'S';
}

function displayValue(value: string | null | undefined): string {
  return value?.trim() || 'Not provided';
}

export default function StudentProfilePage() {
  const { session } = useAuth();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError(null);
    setProfile(null);

    if (!session || session.role !== 'student') {
      setLoadError('A signed-in student account is required to load this profile.');
      setLoading(false);
      return () => controller.abort();
    }

    fetchStudentProfile(session.userId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setProfile(result);
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(getRequestErrorMessage(requestError, 'Could not load the student profile.'));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadKey, session]);

  return (
    <div className="space-y-7">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-violet-700">Student workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.1rem]">
            Profile
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            Your Learnify account and class information.
          </p>
        </div>
        <button
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={loading}
          onClick={() => setReloadKey((value) => value + 1)}
          type="button"
        >
          {loading ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" size={14} />
          ) : (
            <RefreshCw aria-hidden="true" size={14} />
          )}
          Refresh profile
        </button>
      </section>

      {loadError && (
        <div
          className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
          role="alert"
        >
          <p className="text-sm text-rose-700">{loadError}</p>
          <button
            className="min-h-9 w-fit rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            disabled={loading}
            onClick={() => setReloadKey((value) => value + 1)}
            type="button"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-slate-500" role="status">
          <LoaderCircle aria-hidden="true" className="animate-spin text-violet-700" size={18} />
          Loading your profile…
        </div>
      ) : profile ? (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.2fr)]">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-sm shadow-slate-900/[0.02] sm:p-8">
            <div className="mx-auto grid size-24 place-items-center rounded-full bg-gradient-to-br from-violet-100 to-fuchsia-100 text-2xl font-bold text-violet-800 ring-4 ring-white shadow-sm">
              {profileInitials(profile.full_name)}
            </div>
            <h2 className="mt-5 text-xl font-semibold text-slate-900">
              {displayValue(profile.full_name)}
            </h2>
            <p className="mt-1 break-words text-sm text-slate-500">{displayValue(profile.email)}</p>
            <div className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
              <ShieldCheck aria-hidden="true" size={14} />
              Account ID {profile.id}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-7">
            <div className="mb-5">
              <h2 className="font-semibold text-slate-900">Account details</h2>
              <p className="mt-1 text-xs text-slate-500">
                These details are read-only in the current Learnify API.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <ProfileDetail icon={Phone} label="Phone number" value={displayValue(profile.phone)} />
              <ProfileDetail icon={UserRound} label="Gender" value={displayValue(profile.gender)} />
              <ProfileDetail
                icon={CalendarDays}
                label="Date of joining"
                value={displayValue(profile.date_of_joining)}
              />
              <ProfileDetail
                icon={GraduationCap}
                label="Class"
                value={displayValue(profile.class_name)}
              />
              <ProfileDetail
                icon={BookOpen}
                label="Subjects"
                value={displayValue(profile.subject)}
              />
            </div>
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-xs leading-5 text-slate-500">
              <LockKeyhole aria-hidden="true" className="mt-0.5 shrink-0 text-slate-400" size={15} />
              Passwords are not returned by the profile API and are never displayed here.
            </div>
          </section>
        </div>
      ) : !loadError ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center text-sm text-slate-500">
          No student profile was returned.
        </div>
      ) : null}
    </div>
  );
}
