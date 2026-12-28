import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CircleDollarSign, LoaderCircle, Plus, Search, X } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import {
  createFeeRecord,
  fetchFees,
  type FeeRecord,
  type FeeStatusFilter,
} from '../services/feesService';
import { getRequestErrorMessage } from '../services/authService';

interface FeeFormValues {
  studentName: string;
  totalAmount: string;
  pendingAmount: string;
}

const initialForm: FeeFormValues = {
  studentName: '',
  totalAmount: '',
  pendingAmount: '',
};

const inputClass =
  'mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100';
const labelClass = 'block text-xs font-semibold text-slate-600';
const statusOptions: { label: string; value: FeeStatusFilter }[] = [
  { label: 'All', value: '' },
  { label: 'Paid', value: 'Paid' },
  { label: 'Pending', value: 'Pending' },
];
const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function parseAmount(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : null;
}

function formatCurrency(value: number | string | null | undefined): string {
  const amount = parseAmount(value);
  return amount === null ? '—' : currencyFormatter.format(amount);
}

function statusOf(fee: FeeRecord): string {
  if (fee.status) {
    return fee.status;
  }
  return parseAmount(fee.pending_amount) === 0 ? 'Paid' : 'Pending';
}

function FeeStatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const style =
    normalized === 'paid'
      ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
      : normalized === 'overdue'
        ? 'bg-rose-50 text-rose-700 ring-rose-200'
        : normalized === 'pending'
          ? 'bg-amber-50 text-amber-800 ring-amber-200'
          : 'bg-slate-100 text-slate-600 ring-slate-200';
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ring-inset ${style}`}>
      {status}
    </span>
  );
}

export default function AdminFeesPage() {
  const [fees, setFees] = useState<FeeRecord[] | null>(null);
  const [statusFilter, setStatusFilter] = useState<FeeStatusFilter>('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FeeFormValues>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setFees(null);
    setLoadError(null);

    fetchFees(statusFilter, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setFees(result);
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(getRequestErrorMessage(requestError, 'Could not load fee records.'));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadKey, statusFilter]);

  const visibleFees = useMemo(() => {
    if (!fees) {
      return [];
    }
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return fees;
    }
    return fees.filter((fee) => fee.student_name?.toLowerCase().includes(normalizedQuery));
  }, [fees, query]);

  const totalAmount = parseAmount(form.totalAmount);
  const pendingAmount = parseAmount(form.pendingAmount);
  const paidAmount =
    totalAmount !== null && pendingAmount !== null ? totalAmount - pendingAmount : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    setNotice(null);

    const studentName = form.studentName.trim();
    const total = parseAmount(form.totalAmount);
    const pending = parseAmount(form.pendingAmount);
    if (!studentName || total === null || pending === null) {
      setSubmitError('Enter a student name, total fee, and pending amount.');
      return;
    }
    if (total <= 0) {
      setSubmitError('Total fee must be greater than zero.');
      return;
    }
    if (pending < 0 || pending > total) {
      setSubmitError('Pending amount must be between zero and the total fee.');
      return;
    }

    setSubmitting(true);
    try {
      const message = await createFeeRecord({
        student_name: studentName,
        total_amount: total,
        pending_amount: pending,
      });
      setNotice(message);
      setForm(initialForm);
      setShowForm(false);
      setStatusFilter('');
      setReloadKey((value) => value + 1);
    } catch (requestError: unknown) {
      setSubmitError(getRequestErrorMessage(requestError, 'Could not add this fee record.'));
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
            Fee management
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            Review fee balances and add records to the existing Learnify fee register.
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
          {showForm ? 'Close form' : 'Add fee record'}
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
            <h2 className="font-semibold text-slate-900">Add a fee record</h2>
            <p className="mt-1 text-xs text-slate-500">
              The existing API calculates Paid or Pending status from the pending amount.
            </p>
          </div>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <label className={labelClass}>
                Student name
                <input
                  autoComplete="name"
                  className={inputClass}
                  onChange={(event) => setForm({ ...form, studentName: event.target.value })}
                  required
                  value={form.studentName}
                />
              </label>
              <label className={labelClass}>
                Total fee (₹)
                <input
                  className={inputClass}
                  min="0.01"
                  onChange={(event) => setForm({ ...form, totalAmount: event.target.value })}
                  required
                  step="any"
                  type="number"
                  value={form.totalAmount}
                />
              </label>
              <label className={labelClass}>
                Pending amount (₹)
                <input
                  className={inputClass}
                  min="0"
                  onChange={(event) => setForm({ ...form, pendingAmount: event.target.value })}
                  required
                  step="any"
                  type="number"
                  value={form.pendingAmount}
                />
              </label>
            </div>

            {paidAmount !== null && totalAmount !== null && pendingAmount !== null && (
              <div className="flex flex-wrap gap-x-6 gap-y-2 rounded-xl bg-slate-50 px-4 py-3 text-sm">
                <span className="text-slate-500">
                  Paid amount <strong className="ml-1 text-emerald-700">{formatCurrency(paidAmount)}</strong>
                </span>
                <span className="text-slate-500">
                  Status <strong className="ml-1 text-slate-800">{pendingAmount === 0 ? 'Paid' : 'Pending'}</strong>
                </span>
              </div>
            )}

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
                {submitting ? 'Saving…' : 'Add fee record'}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
        <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
              <CircleDollarSign aria-hidden="true" size={19} />
            </span>
            <div>
              <h2 className="font-semibold text-slate-800">Fee records</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {fees ? `${visibleFees.length} shown` : 'Current school fee register'}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div aria-label="Filter fees by status" className="flex rounded-xl bg-slate-100 p-1" role="group">
              {statusOptions.map(({ label, value }) => (
                <button
                  aria-pressed={statusFilter === value}
                  className={`min-h-8 rounded-lg px-3 text-xs font-semibold transition ${
                    statusFilter === value
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  key={label}
                  onClick={() => setStatusFilter(value)}
                  type="button"
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="relative sm:w-56">
              <span className="sr-only">Search by student name</span>
              <Search
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />
              <input
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search students…"
                value={query}
              />
            </label>
          </div>
        </div>

        {loadError && (
          <div className="flex flex-col gap-3 border-b border-rose-100 bg-rose-50/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6" role="alert">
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

        {loading ? (
          <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-500" role="status">
            <LoaderCircle aria-hidden="true" className="animate-spin text-indigo-600" size={18} />
            Loading fee records…
          </div>
        ) : !fees ? (
          <EmptyState
            icon={CircleDollarSign}
            title="Fee register unavailable"
            description="Check the Learnify API connection and try again."
          />
        ) : fees.length === 0 ? (
          <EmptyState
            icon={CircleDollarSign}
            title={statusFilter ? `No ${statusFilter.toLowerCase()} fee records` : 'No fee records yet'}
            description="Records from the existing fee register will appear here."
          />
        ) : visibleFees.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching fee records"
            description="Try another student name or status filter."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[760px] w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3.5 font-semibold sm:px-6">Student</th>
                  <th className="px-4 py-3.5 font-semibold">Total</th>
                  <th className="px-4 py-3.5 font-semibold">Paid</th>
                  <th className="px-4 py-3.5 font-semibold">Pending</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold sm:px-6">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleFees.map((fee) => {
                  const total = parseAmount(fee.total_amount);
                  const pending = parseAmount(fee.pending_amount);
                  const paid = total !== null && pending !== null ? total - pending : null;
                  return (
                    <tr className="text-slate-600" key={fee.id}>
                      <td className="px-5 py-4 font-semibold text-slate-800 sm:px-6">
                        {fee.student_name || '—'}
                      </td>
                      <td className="px-4 py-4">{formatCurrency(fee.total_amount)}</td>
                      <td className="px-4 py-4 font-medium text-emerald-700">
                        {paid === null ? '—' : formatCurrency(paid)}
                      </td>
                      <td className="px-4 py-4 font-medium text-amber-700">
                        {formatCurrency(fee.pending_amount)}
                      </td>
                      <td className="px-4 py-4"><FeeStatusBadge status={statusOf(fee)} /></td>
                      <td className="px-5 py-4 text-xs text-slate-500 sm:px-6">
                        {fee.created_at || '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {fees && fees.length > 0 && (
          <div className="border-t border-slate-100 px-5 py-3.5 text-xs text-slate-400 sm:px-6">
            Paid amount is calculated from total minus pending, matching the Android fee summary.
          </div>
        )}
      </section>
    </div>
  );
}
