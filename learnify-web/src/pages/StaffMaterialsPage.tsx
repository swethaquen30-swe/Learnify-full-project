import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { BookOpen, Download, FileText, LoaderCircle, Search, Trash2, Upload, X } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../contexts/AuthContext';
import {
  deleteStudyMaterial,
  fetchStudyMaterials,
  getSafeStudyMaterialDownloadUrl,
  uploadStudyMaterial,
  type StudyMaterial,
} from '../services/studyMaterialsService';
import { getRequestErrorMessage } from '../services/authService';
import { fetchAttendanceStudents } from '../services/attendanceService';
import { fetchStaffProfile } from '../services/staffProfileService';

interface UploadFormValues {
  title: string;
  subject: string;
  className: string;
}

const initialForm: UploadFormValues = {
  title: '',
  subject: '',
  className: '',
};

const inputClass =
  'mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100';
const labelClass = 'block text-xs font-semibold text-slate-600';

function numericMaterialId(material: StudyMaterial): number | null {
  const id = Number(material.id);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export default function StaffMaterialsPage() {
  const { session } = useAuth();
  const fileInput = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<UploadFormValues>(initialForm);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [materials, setMaterials] = useState<StudyMaterial[] | null>(null);
  const [materialsClass, setMaterialsClass] = useState('');
  const [availableClasses, setAvailableClasses] = useState<string[]>([]);
  const [classOptionsLoading, setClassOptionsLoading] = useState(true);
  const [classOptionsError, setClassOptionsError] = useState<string | null>(null);
  const [loadingMaterials, setLoadingMaterials] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [reloadClasses, setReloadClasses] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setClassOptionsLoading(true);
    setClassOptionsError(null);
    setAvailableClasses([]);

    if (!session || session.role !== 'staff') {
      setClassOptionsError('A signed-in staff account is required to load student classes.');
      setClassOptionsLoading(false);
      return () => controller.abort();
    }

    const staffId = session.userId;
    async function loadClasses() {
      try {
        await fetchStaffProfile(staffId, controller.signal);
        const students = await fetchAttendanceStudents(controller.signal);
        if (controller.signal.aborted) {
          return;
        }
        const classes = Array.from(
          new Set(
            students.flatMap((student) => {
              const className = student.class_name?.trim();
              return className ? [className] : [];
            }),
          ),
        ).sort((first, second) => first.localeCompare(second));
        setAvailableClasses(classes);
        setForm((current) => ({
          ...current,
          className: classes.includes(current.className) ? current.className : '',
        }));
        if (classes.length === 0) {
          setClassOptionsError('No assigned Student classes were returned by the existing API.');
        }
      } catch (requestError: unknown) {
        if (!controller.signal.aborted) {
          setClassOptionsError(
            getRequestErrorMessage(requestError, 'Could not load assigned Student classes.'),
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setClassOptionsLoading(false);
        }
      }
    }

    void loadClasses();
    return () => controller.abort();
  }, [reloadClasses, session]);

  useEffect(() => {
    if (!materialsClass) {
      setMaterials(null);
      setLoadingMaterials(false);
      setLoadError(null);
      return;
    }

    const controller = new AbortController();
    setLoadingMaterials(true);
    setMaterials(null);
    setLoadError(null);

    fetchStudyMaterials(materialsClass, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setMaterials(result);
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(
            getRequestErrorMessage(requestError, 'Could not load study materials for this class.'),
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingMaterials(false);
        }
      });

    return () => controller.abort();
  }, [materialsClass, reloadKey]);

  const visibleMaterials = useMemo(() => {
    if (!materials) {
      return [];
    }
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return materials;
    }
    return materials.filter((material) =>
      `${material.title ?? ''} ${material.subject ?? ''}`.toLowerCase().includes(normalizedQuery),
    );
  }, [materials, query]);

  function chooseFile(selected: File | undefined) {
    setFileError(null);
    setSubmitError(null);
    if (!selected) {
      setFile(null);
      return;
    }
    if (!selected.name.toLowerCase().endsWith('.pdf')) {
      setFile(null);
      if (fileInput.current) {
        fileInput.current.value = '';
      }
      setFileError('Choose a PDF file. The existing upload endpoint only accepts a .pdf filename.');
      return;
    }
    setFile(selected);
  }

  function loadClassMaterials() {
    const className = form.className.trim();
    if (!className) {
      setLoadError('Enter a class name before loading materials.');
      setMaterials(null);
      return;
    }
    setLoadError(null);
    setQuery('');
    setMaterialsClass(className);
    setReloadKey((value) => value + 1);
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    setNotice(null);

    const title = form.title.trim();
    const subject = form.subject.trim();
    const className = form.className.trim();
    if (!title || !subject || !className) {
      setSubmitError('Enter a title, subject, and class name.');
      return;
    }
    if (!availableClasses.includes(className)) {
      setSubmitError('Choose a class currently assigned to at least one Student.');
      return;
    }
    if (!file) {
      setSubmitError('Select a PDF file before uploading.');
      return;
    }
    if (!session || session.role !== 'staff') {
      setSubmitError('A signed-in staff account is required to upload materials.');
      return;
    }

    setUploading(true);
    try {
      const message = await uploadStudyMaterial({
        title,
        subject,
        class_name: className,
        uploaded_by: session.userId,
        pdf: file,
      });
      setNotice(message);
      setForm((current) => ({ ...current, title: '', subject: '' }));
      setFile(null);
      setFileError(null);
      if (fileInput.current) {
        fileInput.current.value = '';
      }
      setMaterialsClass(className);
      setQuery('');
      setReloadKey((value) => value + 1);
    } catch (requestError: unknown) {
      setSubmitError(getRequestErrorMessage(requestError, 'Could not upload this study material.'));
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(material: StudyMaterial) {
    const id = numericMaterialId(material);
    if (!id) {
      setLoadError('This material has an invalid ID and cannot be deleted.');
      return;
    }
    if (
      !window.confirm(
        `Delete "${material.title || 'this material'}"? The existing API will remove its record and attempt to delete the uploaded file.`,
      )
    ) {
      return;
    }

    setDeletingId(id);
    setLoadError(null);
    setNotice(null);
    try {
      const result = await deleteStudyMaterial(id);
      setNotice(
        result.fileRemoved === false
          ? 'The material record was deleted, but the server could not remove the uploaded file.'
          : result.message,
      );
      setReloadKey((value) => value + 1);
    } catch (requestError: unknown) {
      setLoadError(getRequestErrorMessage(requestError, 'Could not delete this study material.'));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-7">
      <section>
        <p className="text-sm font-semibold text-emerald-700">Staff workspace</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.1rem]">
          Study materials
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
          Upload PDF resources for a class and manage materials already shared there.
        </p>
      </section>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
          {notice}
        </div>
      )}

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-7">
        <div className="mb-5 flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
            <Upload aria-hidden="true" size={18} />
          </span>
          <div>
            <h2 className="font-semibold text-slate-900">Upload a PDF</h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Files are uploaded to the existing Learnify PHP service.
            </p>
          </div>
        </div>

        <form className="space-y-5" onSubmit={handleUpload}>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <label className={labelClass}>
              Title
              <input
                className={inputClass}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                required
                value={form.title}
              />
            </label>
            <label className={labelClass}>
              Subject
              <input
                className={inputClass}
                onChange={(event) => setForm({ ...form, subject: event.target.value })}
                required
                value={form.subject}
              />
            </label>
            <label className={labelClass}>
              Student class
              <select
                className={inputClass}
                disabled={classOptionsLoading || availableClasses.length === 0 || uploading}
                onChange={(event) => setForm((current) => ({ ...current, className: event.target.value }))}
                required
                value={form.className}
              >
                <option value="">
                  {classOptionsLoading ? 'Loading Student classes…' : 'Select a Student class'}
                </option>
                {availableClasses.map((className) => (
                  <option key={className} value={className}>{className}</option>
                ))}
              </select>
            </label>
            <label className={labelClass}>
              PDF file
              <input
                accept="application/pdf,.pdf"
                className={`${inputClass} file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-indigo-700`}
                onChange={(event) => chooseFile(event.target.files?.[0])}
                ref={fileInput}
                required
                type="file"
              />
            </label>
          </div>

          {classOptionsError && (
            <div className="flex flex-col gap-2 rounded-xl bg-amber-50 px-3.5 py-3 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between" role="status">
              <p>{classOptionsError}</p>
              <button
                className="min-h-8 w-fit rounded-lg border border-amber-200 bg-white px-3 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                disabled={classOptionsLoading}
                onClick={() => setReloadClasses((value) => value + 1)}
                type="button"
              >
                Retry class list
              </button>
            </div>
          )}

          {file && (
            <p className="flex items-center gap-2 text-xs text-slate-500">
              <FileText aria-hidden="true" className="text-rose-600" size={15} />
              {file.name} · {(file.size / (1024 * 1024)).toFixed(2)} MB
              <button
                aria-label="Remove selected PDF"
                className="grid size-7 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                onClick={() => chooseFile(undefined)}
                type="button"
              >
                <X aria-hidden="true" size={14} />
              </button>
            </p>
          )}

          {fileError && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700" role="alert">
              {fileError}
            </p>
          )}
          {submitError && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700" role="alert">
              {submitError}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button
              className="min-h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              disabled={uploading}
              onClick={() => {
                setForm(initialForm);
                setFile(null);
                setFileError(null);
                setSubmitError(null);
                if (fileInput.current) {
                  fileInput.current.value = '';
                }
              }}
              type="button"
            >
              Clear form
            </button>
            <button
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={uploading}
              type="submit"
            >
              {uploading && <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />}
              {uploading ? 'Uploading…' : 'Upload material'}
            </button>
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
        <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
              <BookOpen aria-hidden="true" size={19} />
            </span>
            <div>
              <h2 className="font-semibold text-slate-800">Existing class materials</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {materialsClass ? `Class ${materialsClass}` : 'Enter a class name to load its materials'}
                {materials ? ` · ${visibleMaterials.length} shown` : ''}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative sm:w-56">
              <span className="sr-only">Search materials</span>
              <Search
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />
              <input
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                disabled={!materials}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search title or subject…"
                value={query}
              />
            </label>
            <button
              className="min-h-10 rounded-xl border border-slate-200 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!form.className.trim() || loadingMaterials}
              onClick={loadClassMaterials}
              type="button"
            >
              {loadingMaterials ? 'Loading…' : 'Load class materials'}
            </button>
          </div>
        </div>

        {loadError && (
          <div className="flex flex-col gap-3 border-b border-rose-100 bg-rose-50/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6" role="alert">
            <p className="text-sm text-rose-700">{loadError}</p>
            {materialsClass && (
              <button
                className="min-h-9 w-fit rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                onClick={() => setReloadKey((value) => value + 1)}
                type="button"
              >
                Retry
              </button>
            )}
          </div>
        )}

        {loadingMaterials ? (
          <div className="flex min-h-44 items-center justify-center gap-2 text-sm text-slate-500" role="status">
            <LoaderCircle aria-hidden="true" className="animate-spin text-indigo-600" size={18} />
            Loading class materials…
          </div>
        ) : !materials ? (
          <EmptyState
            compact
            icon={BookOpen}
            title="Load class materials"
            description="Materials are listed by class in the existing Learnify API."
          />
        ) : materials.length === 0 ? (
          <EmptyState
            compact
            icon={BookOpen}
            title="No materials found"
            description={`No study materials were returned for ${materialsClass}.`}
          />
        ) : visibleMaterials.length === 0 ? (
          <EmptyState
            compact
            icon={Search}
            title="No matching materials"
            description="Try searching by a different title or subject."
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {visibleMaterials.map((material) => {
              const id = numericMaterialId(material);
              const downloadUrl = getSafeStudyMaterialDownloadUrl(material.downloadUrl);
              return (
                <li className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6" key={material.id}>
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-600">
                      <FileText aria-hidden="true" size={18} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-800">{material.title || 'Untitled material'}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {material.subject || 'Subject not specified'}
                        {material.uploaded_at ? ` · ${material.uploaded_at}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {downloadUrl ? (
                      <a
                        className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                        href={downloadUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        <Download aria-hidden="true" size={14} />
                        Open PDF
                      </a>
                    ) : (
                      <span className="text-xs text-rose-600">Download link unavailable</span>
                    )}
                    <button
                      aria-label={`Delete ${material.title || 'material'}`}
                      className="grid size-9 place-items-center rounded-lg text-slate-500 transition hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                      disabled={deletingId === id || id === null}
                      onClick={() => void handleDelete(material)}
                      type="button"
                    >
                      {deletingId === id ? (
                        <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
                      ) : (
                        <Trash2 aria-hidden="true" size={16} />
                      )}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
