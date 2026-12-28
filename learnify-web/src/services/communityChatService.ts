import { apiClient } from './apiClient';

export type CommunityChatRole = 'STAFF' | 'STUDENT';

export interface CommunityMessage {
  messageId: number;
  senderId: number;
  senderRole: string;
  recipientRole: string | null;
  recipientId: number | null;
  message: string;
  createdAt: string | null;
}

interface ApiResponse {
  success?: boolean;
  message?: string;
  messages?: unknown;
  inserted?: unknown;
}

interface SendMessageInput {
  userId: number;
  role: CommunityChatRole;
  message: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function positiveId(value: unknown, field: string): number {
  const parsed = typeof value === 'number' || typeof value === 'string' ? Number(value) : NaN;
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new Error(`The chat API returned an invalid ${field}.`);
  }
  return parsed;
}

function parseMessage(value: unknown, index: number): CommunityMessage {
  if (!isRecord(value)) {
    throw new Error(`The chat API returned an invalid message at position ${index + 1}.`);
  }
  if (typeof value.message !== 'string') {
    throw new Error(`The chat API returned invalid message text at position ${index + 1}.`);
  }

  return {
    messageId: positiveId(value.message_id, 'message ID'),
    senderId: positiveId(value.sender_id, 'sender ID'),
    senderRole: typeof value.sender_role === 'string' ? value.sender_role.trim().toUpperCase() : '',
    recipientRole:
      typeof value.recipient_role === 'string' ? value.recipient_role.trim().toUpperCase() : null,
    recipientId:
      value.recipient_id === null || value.recipient_id === undefined
        ? null
        : positiveId(value.recipient_id, 'recipient ID'),
    message: value.message,
    createdAt: typeof value.created_at === 'string' ? value.created_at : null,
  };
}

export async function fetchCommunityMessages(
  userId: number,
  role: CommunityChatRole,
  signal: AbortSignal,
): Promise<CommunityMessage[]> {
  const response = await apiClient.get<ApiResponse>('/get_messages.php', {
    params: { user_id: userId, role },
    signal,
  });
  if (response.data.success !== true) {
    throw new Error(response.data.message || 'get_messages.php returned an unsuccessful response.');
  }
  if (!Array.isArray(response.data.messages)) {
    throw new Error('get_messages.php returned an invalid messages list.');
  }
  return response.data.messages.map(parseMessage);
}

export async function sendCommunityMessage(input: SendMessageInput): Promise<CommunityMessage | null> {
  const message = input.message.trim();
  if (input.userId <= 0 || !message) {
    throw new Error('A signed-in account and a non-empty message are required.');
  }

  const recipientRole: CommunityChatRole = input.role === 'STAFF' ? 'STUDENT' : 'STAFF';
  const response = await apiClient.post<ApiResponse>('/send_message.php', {
    sender_id: input.userId,
    sender_role: input.role,
    message,
    recipient_role: recipientRole,
    recipient_id: null,
  });
  if (response.data.success !== true) {
    throw new Error(response.data.message || 'send_message.php returned an unsuccessful response.');
  }
  return response.data.inserted === null || response.data.inserted === undefined
    ? null
    : parseMessage(response.data.inserted, 0);
}
