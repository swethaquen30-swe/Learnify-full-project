import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CalendarDays,
  Check,
  ClipboardCheck,
  LoaderCircle,
  Search,
  Users,
  X,
} from 'lucide-react';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../contexts/AuthContext';
import {
  fetchAttendanceStudents,
  fetchClassAttendance,
  submitAttendance,
  type AttendanceMark,
  type AttendanceStudent,
} from '../services/attendanceService';
import { getRequestErrorMessage } from '../services/authService';

function localDateValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function attendanceStatus(value: string): AttendanceMark {
  const normalized = value.trim().toLowerCase();
  if (normalized === 'p' || normalized === 'present') {
    return 'P';
  }
  if (normalized === 'a' || normalized === 'absent') {
    return 'A';
  }
  throw new Error('The attendance API returned an unsupported status.');
}

function validStudentId(student: AttendanceStudent): number {
  const id = Number(student.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error('The student list contains an invalid student ID.');
  }
  return id;
}

function dayLabel(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  if (!Number.isFinite(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export default function StaffAttendancePage() {
  const { session } = useAuth();
  const [students, setStudents] = useState<AttendanceStudent[] | null>(null);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentsError, setStudentsError] = useState<string | null>(null);
  const [selectedClass, setSelectedClass] = useState('');
  const [attendanceDate, setAttendanceDate] = useState(() => localDateValue(new Date()));
  const [marks, setMarks] = useState<Record<string, AttendanceMark>>({});
  const [savedStudentIds, setSavedStudentIds] = useState<Set<string>>(new Set());
  const [savedRecordCount, setSavedRecordCount] = useState(0);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attendanceError, setAttendanceError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [query, setQuery] = useState('');
  const [reloadStudents, setReloadStudents] = useState(0);
  const [reloadAttendance, setReloadAttendance] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStudentsLoading(true);
    setStudentsError(null);
    setStudents(null);

    fetchAttendanceStudents(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setStudents(result);
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setStudentsError(
            getRequestErrorMessage(requestError, 'Could not load students for attendance.'),
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setStudentsLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadStudents]);

  const classOptions = useMemo(() => {
    if (!students) {
      return [];
    }
    return Array.from(
      new Set(
        students.flatMap((student) =>
          student.class_name?.trim() ? [student.class_name] : [],
        ),
      ),
    ).sort((first, second) => first.localeCompare(second));
  }, [students]);

  const classStudents = useMemo(
    () => students?.filter((student) => student.class_name === selectedClass) ?? [],
    [selectedClass, students],
  );

  const visibleStudents = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return classStudents;
    }
    return classStudents.filter((student) =>
      `${student.full_name} ${student.id}`.toLowerCase().includes(normalizedQuery),
    );
  }, [classStudents, query]);

  const presentCount = classStudents.filter((student) => marks[String(student.id)] === 'P').length;
  const absentCount = classStudents.filter((student) => marks[String(student.id)] === 'A').length;

  useEffect(() => {
    if (!selectedClass || !attendanceDate || !students) {
      setMarks({});
      setSavedStudentIds(new Set());
      setSavedRecordCount(0);
      setAttendanceLoading(false);
      setAttendanceError(null);
      return;
    }

    const controller = new AbortController();
    setAttendanceLoading(true);
    setAttendanceError(null);

    fetchClassAttendance(selectedClass, attendanceDate, controller.signal)
      .then((records) => {
        if (controller.signal.aborted) {
          return;
        }

        const nextMarks: Record<string, AttendanceMark> = {};
        const nextSavedIds = new Set<string>();
        for (const student of students.filter((entry) => entry.class_name === selectedClass)) {
          nextMarks[String(student.id)] = 'P';
        }
        for (const record of records) {
          const studentId = String(record.student_id);
          if (Object.hasOwn(nextMarks, studentId)) {
            nextMarks[studentId] = attendanceStatus(record.status);
            nextSavedIds.add(studentId);
          }
        }
        setMarks(nextMarks);
        setSavedStudentIds(nextSavedIds);
        setSavedRecordCount(records.length);
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setMarks({});
          setSavedStudentIds(new Set());
          setSavedRecordCount(0);
          setAttendanceError(
            getRequestErrorMessage(requestError, 'Could not load saved attendance for this date.'),
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setAttendanceLoading(false);
        }
      });

    return () => controller.abort();
  }, [attendanceDate, reloadAttendance, selectedClass, students]);

  function changeClass(className: string) {
    setSelectedClass(className);
    setMarks({});
    setSavedStudentIds(new Set());
    setSavedRecordCount(0);
    setAttendanceLoading(Boolean(className));
    setAttendanceError(null);
    setSubmitError(null);
  }

  function changeDate(date: string) {
    setAttendanceDate(date);
    setMarks({});
    setSavedStudentIds(new Set());
    setSavedRecordCount(0);
    setAttendanceLoading(Boolean(selectedClass && date));
    setAttendanceError(null);
    setSubmitError(null);
  }

  function setStudentMark(student: AttendanceStudent, status: AttendanceMark) {
    setMarks((current) => ({ ...current, [String(student.id)]: status }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    setNotice(null);

    if (!session || session.role !== 'staff') {
      setSubmitError('A signed-in staff account is required to submit attendance.');
      return;
    }
    if (!selectedClass || !attendanceDate || classStudents.length === 0) {
      setSubmitError('Select a class with students before submitting attendance.');
      return;
    }
    if (attendanceLoading || attendanceError) {
      setSubmitError('Wait for saved attendance to load successfully before submitting.');
      return;
    }
    if (classStudents.some((student) => !marks[String(student.id)])) {
      setSubmitError('Set a present or absent status for every student.');
      return;
    }
    if (
      !window.confirm(
        `Submitting will replace all attendance records for ${selectedClass} on ${attendanceDate} with the current roster. Continue?`,
      )
    ) {
      return;
    }

    setSubmitting(true);
    try {
      const message = await submitAttendance({
        staff_id: session.userId,
        class_name: selectedClass,
        attendance_date: attendanceDate,
        attendance: classStudents.map((student) => ({
          student_id: validStudentId(student),
          status: marks[String(student.id)],
        })),
      });
      setNotice(message);
      setReloadAttendance((value) => value + 1);
    } catch (requestError: unknown) {
      setSubmitError(getRequestErrorMessage(requestError, 'Could not submit attendance.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-7">
      <section>
        <p className="text-sm font-semibold text-emerald-700">Staff workspace</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.1rem]">
          Attendance
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
          Select a class and date, review each student’s status, then submit the complete roster.
        </p>
      </section>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
          {notice}
        </div>
      )}

      {studentsError && (
        <div className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between" role="alert">
          <p className="text-sm text-rose-700">{studentsError}</p>
          <button
            className="min-h-9 w-fit rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            onClick={() => setReloadStudents((value) => value + 1)}
            type="button"
          >
            Retry
          </button>
        </div>
      )}

      <section className="grid gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:grid-cols-2 sm:p-6">
        <label className="block text-xs font-semibold text-slate-600">
          Class
          <select
            className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            disabled={studentsLoading || classOptions.length === 0 || submitting}
            onChange={(event) => changeClass(event.target.value)}
            value={selectedClass}
          >
            <option value="">Select a class</option>
            {classOptions.map((className) => (
              <option key={className} value={className}>{className}</option>
            ))}
          </select>
        </label>
        <label className="block text-xs font-semibold text-slate-600">
          Attendance date
          <input
            className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            disabled={submitting}
            max={localDateValue(new Date())}
            onChange={(event) => changeDate(event.target.value)}
            required
            type="date"
            value={attendanceDate}
          />
        </label>
        <div className="flex flex-wrap gap-2 sm:col-span-2" aria-live="polite">
          <span className="inline-flex min-h-9 items-center gap-2 rounded-full bg-emerald-50 px-3 text-xs font-semibold text-emerald-800">
            <Check aria-hidden="true" size={14} />
            {presentCount} Present
          </span>
          <span className="inline-flex min-h-9 items-center gap-2 rounded-full bg-rose-50 px-3 text-xs font-semibold text-rose-700">
            <X aria-hidden="true" size={14} />
            {absentCount} Absent
          </span>
          {selectedClass && (
            <span className="inline-flex min-h-9 items-center gap-2 rounded-full bg-slate-100 px-3 text-xs font-medium text-slate-600">
              <CalendarDays aria-hidden="true" size={14} />
              {dayLabel(attendanceDate)}
            </span>
          )}
        </div>
      </section>

      {selectedClass && !attendanceLoading && !attendanceError && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
          {savedRecordCount === 0
            ? 'No saved attendance exists for this class and date. The roster starts as Present; mark absences before submitting.'
            : `${savedRecordCount} saved record${savedRecordCount === 1 ? '' : 's'} loaded. Students without a saved row start as Present.`}
          {' '}Submitting will replace all records for this class and date.
        </p>
      )}

      {attendanceError && (
        <div className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between" role="alert">
          <p className="text-sm text-rose-700">{attendanceError}</p>
          <button
            className="min-h-9 w-fit rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            onClick={() => setReloadAttendance((value) => value + 1)}
            type="button"
          >
            Retry
          </button>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
              <Users aria-hidden="true" size={19} />
            </span>
            <div>
              <h2 className="font-semibold text-slate-800">Student roster</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {selectedClass ? `${classStudents.length} students · ${visibleStudents.length} shown` : 'Choose a class to load its roster'}
              </p>
            </div>
          </div>
          <label className="relative sm:w-64">
            <span className="sr-only">Search students</span>
            <Search
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={16}
            />
            <input
              className="min-h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              disabled={!selectedClass}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name or ID…"
              value={query}
            />
          </label>
        </div>

        {studentsLoading ? (
          <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-500" role="status">
            <LoaderCircle aria-hidden="true" className="animate-spin text-emerald-600" size={18} />
            Loading student classes…
          </div>
        ) : studentsError ? (
          <EmptyState
            icon={ClipboardCheck}
            title="Student roster unavailable"
            description="Retry the student list request to continue."
          />
        ) : !students || students.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No students found"
            description="The attendance API returned no students."
          />
        ) : classOptions.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No class assignments found"
            description="The student list does not contain class names, so attendance cannot be safely scoped."
          />
        ) : !selectedClass ? (
          <EmptyState
            icon={ClipboardCheck}
            title="Select a class"
            description="Attendance submissions are scoped to one class and date to preserve other classes’ records."
          />
        ) : attendanceLoading ? (
          <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-500" role="status">
            <LoaderCircle aria-hidden="true" className="animate-spin text-emerald-600" size={18} />
            Loading saved attendance…
          </div>
        ) : attendanceError ? (
          <EmptyState
            icon={ClipboardCheck}
            title="Saved attendance unavailable"
            description="Retry the existing attendance request before changing or submitting this class roster."
          />
        ) : classStudents.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No students in this class"
            description="Choose another class from the student directory."
          />
        ) : visibleStudents.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching students"
            description="Try searching by another name or student ID."
          />
        ) : (
          <form onSubmit={handleSubmit}>
            <ul className="divide-y divide-slate-100">
              {visibleStudents.map((student) => {
                const status = marks[String(student.id)] ?? 'P';
                const isSaved = savedStudentIds.has(String(student.id));
                return (
                  <li className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6" key={student.id}>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-800">{student.full_name}</p>
                      <p className="mt-1 text-xs text-slate-400">
                        Student ID {student.id}
                        {!isSaved && <span className="ml-2 text-amber-700">Not recorded yet</span>}
                      </p>
                    </div>
                    <div aria-label={`Attendance for ${student.full_name}`} className="flex gap-2" role="group">
                      <button
                        aria-pressed={status === 'P'}
                        className={`inline-flex min-h-10 min-w-28 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition ${
                          status === 'P'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                        }`}
                        disabled={submitting}
                        onClick={() => setStudentMark(student, 'P')}
                        type="button"
                      >
                        <Check aria-hidden="true" size={15} />
                        Present
                      </button>
                      <button
                        aria-pressed={status === 'A'}
                        className={`inline-flex min-h-10 min-w-28 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition ${
                          status === 'A'
                            ? 'border-rose-200 bg-rose-50 text-rose-700'
                            : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                        }`}
                        disabled={submitting}
                        onClick={() => setStudentMark(student, 'A')}
                        type="button"
                      >
                        <X aria-hidden="true" size={15} />
                        Absent
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            {submitError && (
              <p className="mx-5 mt-4 rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700 sm:mx-6" role="alert">
                {submitError}
              </p>
            )}

            <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-xs leading-5 text-slate-400">
                Submitting replaces saved attendance for this class and date.
              </p>
              <button
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={submitting || attendanceLoading || Boolean(attendanceError) || classStudents.length === 0}
                type="submit"
              >
                {submitting && <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />}
                {submitting ? 'Submitting…' : 'Submit attendance'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
