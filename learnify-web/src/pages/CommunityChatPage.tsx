import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  LoaderCircle,
  MessageCircle,
  RefreshCw,
  Send,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getRequestErrorMessage } from '../services/authService';
import {
  fetchCommunityMessages,
  sendCommunityMessage,
  type CommunityChatRole,
  type CommunityMessage,
} from '../services/communityChatService';
import { fetchStaffProfile } from '../services/staffProfileService';
import { fetchStudentProfile } from '../services/studentProfileService';

const POLL_INTERVAL_MS = 4000;
const POLL_FAILURE_LIMIT = 6;

function mergeMessages(
  current: CommunityMessage[],
  incoming: CommunityMessage[],
): CommunityMessage[] {
  const byId = new Map<number, CommunityMessage>();
  for (const message of [...current, ...incoming]) {
    byId.set(message.messageId, message);
  }
  return [...byId.values()].sort((first, second) => first.messageId - second.messageId);
}

function messageTime(value: string | null): string {
  if (!value) {
    return '';
  }
  const date = new Date(value.replace(' ', 'T'));
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function isInvalidSessionError(message: string): boolean {
  const normalized = message.toLowerCase();
  return normalized.includes('user not found') || normalized.includes('did not return the signed-in');
}

export default function CommunityChatPage() {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  const isStaff = session?.role === 'staff';
  const role: CommunityChatRole = isStaff ? 'STAFF' : 'STUDENT';
  const userId = session?.userId ?? null;
  const [messages, setMessages] = useState<CommunityMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sessionInvalid, setSessionInvalid] = useState(false);
  const [sending, setSending] = useState(false);
  const endOfMessages = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    let timer: number | undefined;
    let failureCount = 0;
    setMessages([]);
    setLoadError(null);
    setSessionInvalid(false);
    setLoading(true);

    if (!userId || !session || (session.role !== 'staff' && session.role !== 'student')) {
      setLoadError('A signed-in Staff or Student account is required to load messages.');
      setSessionInvalid(true);
      setLoading(false);
      return () => controller.abort();
    }

    const activeUserId = session.userId;
    async function pollMessages() {
      if (!active) {
        return;
      }

      try {
        const incoming = await fetchCommunityMessages(activeUserId, role, controller.signal);
        if (!active) {
          return;
        }
        setMessages((current) => mergeMessages(current, incoming));
        setLoadError(null);
        failureCount = 0;
      } catch (requestError: unknown) {
        if (!active || controller.signal.aborted) {
          return;
        }
        failureCount += 1;
        const detail = getRequestErrorMessage(requestError, 'Could not load the conversation.');
        setLoadError(
          failureCount >= POLL_FAILURE_LIMIT
            ? `${detail} Automatic polling stopped; use Refresh to try again.`
            : detail,
        );
      } finally {
        if (!active) {
          return;
        }
        setLoading(false);
        if (failureCount < POLL_FAILURE_LIMIT) {
          timer = window.setTimeout(() => void pollMessages(), POLL_INTERVAL_MS);
        }
      }
    }

    async function validateAndPoll() {
      try {
        if (role === 'STAFF') {
          await fetchStaffProfile(activeUserId, controller.signal);
        } else {
          await fetchStudentProfile(activeUserId, controller.signal);
        }
        if (active) {
          await pollMessages();
        }
      } catch (requestError: unknown) {
        if (!active || controller.signal.aborted) {
          return;
        }
        const detail = getRequestErrorMessage(requestError, 'Could not verify this Learnify account.');
        if (isInvalidSessionError(detail)) {
          setSessionInvalid(true);
          setLoadError('This saved browser session does not match an existing Learnify account. Sign out and sign in again.');
        } else {
          setLoadError(detail);
        }
        setLoading(false);
      }
    }

    void validateAndPoll();
    return () => {
      active = false;
      controller.abort();
      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
    };
  }, [refreshKey, role, session, userId]);

  useEffect(() => {
    endOfMessages.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!userId || !draft.trim() || sending) {
      return;
    }

    setSending(true);
    setSendError(null);
    try {
      const inserted = await sendCommunityMessage({ userId, role, message: draft });
      setDraft('');
      if (inserted) {
        setMessages((current) => mergeMessages(current, [inserted]));
      } else {
        setRefreshKey((value) => value + 1);
      }
    } catch (requestError: unknown) {
      setSendError(
        `${getRequestErrorMessage(requestError, 'Could not send this message.')} The request will not be retried automatically; refresh the conversation before retrying.`,
      );
    } finally {
      setSending(false);
    }
  }

  function signOutAndReturnToLogin() {
    signOut();
    navigate('/login', { replace: true });
  }

  return (
    <div className="space-y-7">
      <section>
        <p className={`text-sm font-semibold ${isStaff ? 'text-emerald-700' : 'text-violet-700'}`}>
          {isStaff ? 'Staff' : 'Student'} workspace
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.1rem]">
          Community Chat
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
          Messages sent to the other role, plus messages addressed to you or everyone.
        </p>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className={`grid size-10 place-items-center rounded-xl ${isStaff ? 'bg-emerald-50 text-emerald-700' : 'bg-violet-50 text-violet-700'}`}>
              <MessageCircle aria-hidden="true" size={19} />
            </span>
            <div>
              <h2 className="font-semibold text-slate-800">Staff and Student conversation</h2>
              <p className="mt-0.5 text-xs text-slate-500">Refreshes every four seconds while this page is open.</p>
            </div>
          </div>
          <button
            className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            disabled={loading}
            onClick={() => setRefreshKey((value) => value + 1)}
            type="button"
          >
            {loading ? <LoaderCircle aria-hidden="true" className="animate-spin" size={14} /> : <RefreshCw aria-hidden="true" size={14} />}
            Refresh
          </button>
        </div>

        {loadError && (
          <div className="flex flex-col gap-3 border-b border-rose-100 bg-rose-50/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6" role="alert">
            <div className="flex items-start gap-2 text-sm text-rose-700">
              <AlertCircle aria-hidden="true" className="mt-0.5 shrink-0" size={16} />
              <p>{loadError}</p>
            </div>
            {sessionInvalid ? (
              <button
                className="min-h-9 w-fit rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                onClick={signOutAndReturnToLogin}
                type="button"
              >
                Sign out and sign in again
              </button>
            ) : (
              <button
                className="min-h-9 w-fit rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                disabled={loading}
                onClick={() => setRefreshKey((value) => value + 1)}
                type="button"
              >
                Retry
              </button>
            )}
          </div>
        )}

        <ol
          aria-live="polite"
          className="flex min-h-72 max-h-[60vh] flex-col gap-3 overflow-y-auto bg-slate-50/60 px-4 py-5 sm:px-6"
          aria-label="Conversation messages"
        >
          {loading && messages.length === 0 ? (
            <li className="m-auto flex items-center gap-2 text-sm text-slate-500" role="status">
              <LoaderCircle aria-hidden="true" className="animate-spin" size={17} />
              Loading existing messages…
            </li>
          ) : messages.length === 0 ? (
            <li className="m-auto max-w-sm text-center text-sm leading-6 text-slate-500">
              No existing messages were returned for this account.
            </li>
          ) : (
            messages.map((message) => {
              const isOwnMessage = message.senderId === userId;
              const isStudentMessage = message.senderRole === 'STUDENT';
              return (
                <li
                  className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                  key={message.messageId}
                >
                  <article
                    className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[70%] ${
                      isOwnMessage
                        ? isStaff
                          ? 'bg-emerald-700 text-white'
                          : 'bg-violet-700 text-white'
                        : isStudentMessage
                          ? 'border border-violet-100 bg-white text-slate-800'
                          : 'border border-emerald-100 bg-white text-slate-800'
                    }`}
                  >
                    <p className={`mb-1 text-[11px] font-semibold ${isOwnMessage ? 'text-white/75' : 'text-slate-500'}`}>
                      {isOwnMessage ? 'You' : message.senderRole || 'Learnify user'}
                    </p>
                    <p className="whitespace-pre-wrap break-words text-sm leading-6">{message.message}</p>
                    {message.createdAt && (
                      <time className={`mt-2 block text-[10px] ${isOwnMessage ? 'text-white/70' : 'text-slate-400'}`}>
                        {messageTime(message.createdAt)}
                      </time>
                    )}
                  </article>
                </li>
              );
            })
          )}
          <li aria-hidden="true" className="h-px" ref={endOfMessages} />
        </ol>

        {sendError && (
          <p className="border-t border-rose-100 bg-rose-50/80 px-5 py-3 text-sm text-rose-700 sm:px-6" role="alert">
            {sendError}
          </p>
        )}

        <form className="flex items-end gap-3 border-t border-slate-100 p-4 sm:p-5" onSubmit={(event) => void handleSend(event)}>
          <label className="sr-only" htmlFor="community-message">Message</label>
          <textarea
            className="min-h-11 max-h-36 min-w-0 flex-1 resize-y rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100 disabled:bg-slate-50"
            disabled={sessionInvalid || !userId || sending}
            id="community-message"
            onChange={(event) => setDraft(event.target.value)}
            placeholder={`Message ${isStaff ? 'Students' : 'Staff'}…`}
            rows={1}
            value={draft}
          />
          <button
            className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${isStaff ? 'bg-emerald-700 hover:bg-emerald-800' : 'bg-violet-700 hover:bg-violet-800'}`}
            disabled={sessionInvalid || !userId || !draft.trim() || sending}
            type="submit"
          >
            {sending ? <LoaderCircle aria-hidden="true" className="animate-spin" size={16} /> : <Send aria-hidden="true" size={15} />}
            <span className="hidden sm:inline">{sending ? 'Sending…' : 'Send'}</span>
          </button>
        </form>
        <p className="px-5 pb-4 text-xs leading-5 text-slate-400 sm:px-6">
          Messages are sent to the opposite role through the existing Learnify chat API. A send action saves a message to the existing database.
        </p>
      </section>
    </div>
  );
}
