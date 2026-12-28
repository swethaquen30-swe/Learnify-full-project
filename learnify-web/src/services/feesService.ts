import { apiClient } from './apiClient';

export type FeeStatusFilter = '' | 'Paid' | 'Pending';

export interface FeeRecord {
  id: number | string;
  student_name?: string | null;
  total_amount?: number | string | null;
  pending_amount?: number | string | null;
  status?: string | null;
  created_at?: string | null;
}

export interface NewFeeRecord {
  student_name: string;
  total_amount: number;
  pending_amount: number;
}

interface ApiResponse {
  success?: boolean;
  message?: string;
}

interface FeesResponse extends ApiResponse {
  fees?: FeeRecord[];
}

function requireSuccess(response: ApiResponse, endpoint: string): string {
  if (response.success !== true) {
    throw new Error(response.message || `${endpoint} returned an unsuccessful response.`);
  }
  return response.message || 'Fee record saved successfully.';
}

export async function fetchFees(status: FeeStatusFilter, signal: AbortSignal): Promise<FeeRecord[]> {
  const response = status
    ? await apiClient.get<FeesResponse>('/get_fees.php', { params: { status }, signal })
    : await apiClient.get<FeesResponse>('/get_fees.php', { signal });
  requireSuccess(response.data, 'get_fees.php');
  if (!Array.isArray(response.data.fees)) {
    throw new Error('get_fees.php returned an invalid fees list.');
  }
  return response.data.fees;
}

export async function createFeeRecord(fee: NewFeeRecord): Promise<string> {
  const response = await apiClient.post<ApiResponse>('/add_fee.php', fee);
  return requireSuccess(response.data, 'add_fee.php');
}
