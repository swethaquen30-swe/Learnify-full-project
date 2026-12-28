import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../contexts/AuthContext';
import {
  createAdminUser,
  deleteAdminUser,
  fetchAdminUsers,
  updateAdminUser,
  type AdminUser,
  type AdminUserUpdate,
  type NewAdminUser,
} from '../services/adminUsersService';
import { getRequestErrorMessage } from '../services/authService';

interface CreateUserValues extends NewAdminUser {
  confirmPassword: string;
}

type EditUserValues = AdminUserUpdate;

const emptyCreateUser: CreateUserValues = {
  role: 'Student',
  full_name: '',
  email: '',
  password: '',
  confirmPassword: '',
  phone: '',
  gender: '',
  date_of_joining: '',
  class_name: '',
  subject: '',
};

const inputClass =
  'mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100';
const labelClass = 'block text-xs font-semibold text-slate-600';

function numericUserId(user: AdminUser): number | null {
  const id = Number(user.id);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function isManagedRole(role: string): boolean {
  const normalized = role.toLowerCase();
  return normalized === 'student' || normalized === 'staff';
}

function UserRoleBadge({ role }: { role: string }) {
  const normalized = role.toLowerCase();
  const badge =
    normalized === 'student'
      ? 'role-badge role-badge-student'
      : normalized === 'staff' || normalized === 'teacher'
        ? 'role-badge role-badge-staff'
        : 'role-badge role-badge-other';
  return <span className={badge}>{role}</span>;
}

function EditUserDialog({
  user,
  onClose,
  onSaved,
}: {
  user: AdminUser;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [values, setValues] = useState<EditUserValues>(() => ({
    id: numericUserId(user) ?? 0,
    full_name: user.full_name ?? '',
    email: user.email ?? '',
    phone: user.phone ?? '',
  }));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!values.id || !values.full_name.trim() || !values.email.trim()) {
      setError('Name and email are required.');
      return;
    }

    setSaving(true);
    try {
      const message = await updateAdminUser({
        ...values,
        full_name: values.full_name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
      });
      onSaved(message);
    } catch (requestError: unknown) {
      setError(getRequestErrorMessage(requestError, 'Could not update this account.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-slate-950/45 p-4 backdrop-blur-sm">
      <section
        aria-labelledby="edit-user-title"
        aria-modal="true"
        className="my-auto w-full max-w-xl rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Account details</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900" id="edit-user-title">
              Edit user
            </h2>
          </div>
          <button
            aria-label="Close edit form"
            className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
            disabled={saving}
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className={labelClass}>
            Full name
            <input
              autoComplete="name"
              className={inputClass}
              onChange={(event) => setValues({ ...values, full_name: event.target.value })}
              required
              value={values.full_name}
            />
          </label>
          <label className={labelClass}>
            Email address
            <input
              autoComplete="email"
              className={inputClass}
              onChange={(event) => setValues({ ...values, email: event.target.value })}
              required
              type="email"
              value={values.email}
            />
          </label>
          <label className={labelClass}>
            Phone
            <input
              autoComplete="tel"
              className={inputClass}
              onChange={(event) => setValues({ ...values, phone: event.target.value })}
              type="tel"
              value={values.phone}
            />
          </label>

          {error && <p className="rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700" role="alert">{error}</p>}

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button
              className="min-h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              disabled={saving}
              onClick={onClose}
              type="button"
            >
              Cancel
            </button>
            <button
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-semibold text-white hover:bg-indigo-950 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={saving}
              type="submit"
            >
              {saving && <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />}
              Save changes
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function AdminUsersPage() {
  const { session } = useAuth();
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createValues, setCreateValues] = useState<CreateUserValues>(emptyCreateUser);
  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError(null);

    fetchAdminUsers(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setUsers(result);
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(getRequestErrorMessage(requestError, 'Could not load the user directory.'));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadKey]);

  const roleOptions = useMemo(() => {
    if (!users) {
      return [];
    }
    return Array.from(new Set(users.map((user) => user.role).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b),
    );
  }, [users]);

  const filteredUsers = useMemo(() => {
    if (!users) {
      return [];
    }
    const normalizedQuery = query.trim().toLowerCase();
    return users.filter((user) => {
      const matchesRole = roleFilter === 'all' || user.role.toLowerCase() === roleFilter;
      const searchable = [
        user.full_name,
        user.email,
        user.role,
        user.phone,
        user.class_name,
        user.subject,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return matchesRole && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [query, roleFilter, users]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreateError(null);
    setMutationError(null);
    setNotice(null);

    if (
      !createValues.full_name.trim() ||
      !createValues.email.trim() ||
      !createValues.password.trim()
    ) {
      setCreateError('Full name, email, and password are required.');
      return;
    }
    if (createValues.password.trim() !== createValues.confirmPassword.trim()) {
      setCreateError('Passwords do not match.');
      return;
    }
    if (createValues.role === 'Student' && !createValues.class_name.trim()) {
      setCreateError('Enter the student’s class.');
      return;
    }
    if (createValues.role === 'Staff' && !createValues.subject.trim()) {
      setCreateError('Enter the staff member’s subject.');
      return;
    }

    const payload: NewAdminUser = {
      role: createValues.role,
      full_name: createValues.full_name.trim(),
      email: createValues.email.trim(),
      password: createValues.password.trim(),
      phone: createValues.phone.trim(),
      gender: createValues.gender,
      date_of_joining: createValues.date_of_joining,
      class_name: createValues.class_name.trim(),
      subject: createValues.subject.trim(),
    };

    setCreating(true);
    try {
      const message = await createAdminUser(payload);
      setNotice(message);
      setCreateValues({ ...emptyCreateUser, role: payload.role });
      setShowCreateForm(false);
      setReloadKey((value) => value + 1);
    } catch (requestError: unknown) {
      setCreateError(getRequestErrorMessage(requestError, 'Could not create this account.'));
    } finally {
      setCreating(false);
    }
  }

  function handleEditSaved(message: string) {
    setEditingUser(null);
    setNotice(message);
    setMutationError(null);
    setReloadKey((value) => value + 1);
  }

  async function handleDelete(user: AdminUser) {
    const id = numericUserId(user);
    if (!id) {
      setMutationError('This account has an invalid user ID and cannot be deleted.');
      return;
    }
    if (!window.confirm(`Delete ${user.full_name || 'this account'}? This cannot be undone.`)) {
      return;
    }

    setDeletingId(id);
    setMutationError(null);
    setNotice(null);
    try {
      const message = await deleteAdminUser(id);
      setNotice(message);
      setReloadKey((value) => value + 1);
    } catch (requestError: unknown) {
      setMutationError(getRequestErrorMessage(requestError, 'Could not delete this account.'));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-7">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-indigo-600">Administrator workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.1rem]">
            Manage users
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            Add student and staff accounts, or review and update existing account details.
          </p>
        </div>
        <button
          className="inline-flex min-h-11 w-fit items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-950"
          onClick={() => {
            if (showCreateForm) {
              setCreateValues(emptyCreateUser);
            }
            setShowCreateForm(!showCreateForm);
            setCreateError(null);
          }}
          type="button"
        >
          {showCreateForm ? <X aria-hidden="true" size={17} /> : <Plus aria-hidden="true" size={17} />}
          {showCreateForm ? 'Close form' : 'Add user'}
        </button>
      </section>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
          {notice}
        </div>
      )}
      {mutationError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          {mutationError}
        </div>
      )}

      {showCreateForm && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5">
            <h2 className="font-semibold text-slate-900">Add a student or staff account</h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Required fields are sent to the existing Learnify account API.
            </p>
          </div>
          <form className="space-y-5" onSubmit={handleCreate}>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <label className={labelClass}>
                Account type
                <select
                  className={inputClass}
                  onChange={(event) =>
                    setCreateValues({
                      ...createValues,
                      role: event.target.value === 'Staff' ? 'Staff' : 'Student',
                      class_name: '',
                      subject: '',
                    })
                  }
                  value={createValues.role}
                >
                  <option value="Student">Student</option>
                  <option value="Staff">Staff</option>
                </select>
              </label>
              <label className={labelClass}>
                Full name
                <input
                  autoComplete="name"
                  className={inputClass}
                  onChange={(event) => setCreateValues({ ...createValues, full_name: event.target.value })}
                  required
                  value={createValues.full_name}
                />
              </label>
              <label className={labelClass}>
                Email address
                <input
                  autoComplete="email"
                  className={inputClass}
                  onChange={(event) => setCreateValues({ ...createValues, email: event.target.value })}
                  required
                  type="email"
                  value={createValues.email}
                />
              </label>
              <label className={labelClass}>
                Initial password
                <input
                  autoComplete="new-password"
                  className={inputClass}
                  onChange={(event) => setCreateValues({ ...createValues, password: event.target.value })}
                  required
                  type="password"
                  value={createValues.password}
                />
              </label>
              <label className={labelClass}>
                Confirm password
                <input
                  autoComplete="new-password"
                  className={inputClass}
                  onChange={(event) =>
                    setCreateValues({ ...createValues, confirmPassword: event.target.value })
                  }
                  required
                  type="password"
                  value={createValues.confirmPassword}
                />
              </label>
              {createValues.role === 'Student' ? (
                <label className={labelClass}>
                  Class
                  <input
                    className={inputClass}
                    onChange={(event) =>
                      setCreateValues({ ...createValues, class_name: event.target.value })
                    }
                    required
                    value={createValues.class_name}
                  />
                </label>
              ) : (
                <label className={labelClass}>
                  Subject
                  <input
                    className={inputClass}
                    onChange={(event) => setCreateValues({ ...createValues, subject: event.target.value })}
                    required
                    value={createValues.subject}
                  />
                </label>
              )}
              <label className={labelClass}>
                Phone <span className="font-normal text-slate-400">(optional)</span>
                <input
                  autoComplete="tel"
                  className={inputClass}
                  onChange={(event) => setCreateValues({ ...createValues, phone: event.target.value })}
                  type="tel"
                  value={createValues.phone}
                />
              </label>
              <label className={labelClass}>
                Gender <span className="font-normal text-slate-400">(optional)</span>
                <select
                  className={inputClass}
                  onChange={(event) => setCreateValues({ ...createValues, gender: event.target.value })}
                  value={createValues.gender}
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </label>
              <label className={labelClass}>
                Date of joining <span className="font-normal text-slate-400">(optional)</span>
                <input
                  className={inputClass}
                  onChange={(event) =>
                    setCreateValues({ ...createValues, date_of_joining: event.target.value })
                  }
                  type="date"
                  value={createValues.date_of_joining}
                />
              </label>
            </div>

            {createError && (
              <p className="rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700" role="alert">
                {createError}
              </p>
            )}

            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
              <button
                className="min-h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                disabled={creating}
                onClick={() => {
                  setShowCreateForm(false);
                  setCreateValues(emptyCreateUser);
                  setCreateError(null);
                }}
                type="button"
              >
                Cancel
              </button>
              <button
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={creating}
                type="submit"
              >
                {creating && <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />}
                Create account
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
        <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
              <Users aria-hidden="true" size={19} />
            </span>
            <div>
              <h2 className="font-semibold text-slate-800">Existing users</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {users ? `${filteredUsers.length} of ${users.length} accounts` : 'Learnify account directory'}
              </p>
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-[minmax(220px,1fr)_180px] lg:w-[440px]">
            <label className="relative">
              <span className="sr-only">Search users</span>
              <Search
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />
              <input
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search name, email, class…"
                value={query}
              />
            </label>
            <label>
              <span className="sr-only">Filter by role</span>
              <select
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                onChange={(event) => setRoleFilter(event.target.value)}
                value={roleFilter}
              >
                <option value="all">All roles</option>
                {roleOptions.map((role) => (
                  <option key={role} value={role.toLowerCase()}>
                    {role}
                  </option>
                ))}
              </select>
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

        {loading && !users ? (
          <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-500" role="status">
            <LoaderCircle aria-hidden="true" className="animate-spin text-indigo-600" size={18} />
            Loading users…
          </div>
        ) : !users ? (
          <EmptyState
            icon={UserRound}
            title="User directory unavailable"
            description="Check the Learnify API connection and try again."
          />
        ) : users.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No users found"
            description="The user directory is currently empty."
          />
        ) : filteredUsers.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching users"
            description="Try a different search or role filter."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[900px] w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3.5 font-semibold sm:px-6">Name</th>
                  <th className="px-4 py-3.5 font-semibold">Role</th>
                  <th className="px-4 py-3.5 font-semibold">Email</th>
                  <th className="px-4 py-3.5 font-semibold">Phone</th>
                  <th className="px-4 py-3.5 font-semibold">Class / subject</th>
                  <th className="px-5 py-3.5 text-right font-semibold sm:px-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((user) => {
                  const id = numericUserId(user);
                  const self = id === session?.userId;
                  const canManage = isManagedRole(user.role) && id !== null;
                  const affiliation = user.class_name || user.subject || '—';
                  return (
                    <tr className="text-slate-600" key={user.id}>
                      <td className="px-5 py-4 sm:px-6">
                        <div className="font-semibold text-slate-800">{user.full_name || 'Unnamed user'}</div>
                      </td>
                      <td className="px-4 py-4"><UserRoleBadge role={user.role || 'Unknown'} /></td>
                      <td className="px-4 py-4">{user.email || '—'}</td>
                      <td className="px-4 py-4">{user.phone || '—'}</td>
                      <td className="px-4 py-4">{affiliation}</td>
                      <td className="px-5 py-4 sm:px-6">
                        {canManage ? (
                          <div className="flex justify-end gap-1">
                            <button
                              aria-label={`Edit ${user.full_name || 'user'}`}
                              className="grid size-9 place-items-center rounded-lg text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-700"
                              onClick={() => {
                                setMutationError(null);
                                setEditingUser(user);
                              }}
                              type="button"
                            >
                              <Pencil aria-hidden="true" size={16} />
                            </button>
                            {!self && (
                              <button
                                aria-label={`Delete ${user.full_name || 'user'}`}
                                className="grid size-9 place-items-center rounded-lg text-slate-500 transition hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                                disabled={deletingId === id}
                                onClick={() => void handleDelete(user)}
                                type="button"
                              >
                                {deletingId === id ? (
                                  <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
                                ) : (
                                  <Trash2 aria-hidden="true" size={16} />
                                )}
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="block text-right text-xs text-slate-400">
                            {self ? 'Current account' : 'Read only'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {users && users.length > 0 && (
          <div className="flex items-center gap-2 border-t border-slate-100 px-5 py-3.5 text-xs text-slate-400 sm:px-6">
            <UserRound aria-hidden="true" size={14} />
            Account actions are available for student and staff roles.
          </div>
        )}
      </section>

      {editingUser && (
        <EditUserDialog
          onClose={() => setEditingUser(null)}
          onSaved={handleEditSaved}
          user={editingUser}
        />
      )}
    </div>
  );
}
