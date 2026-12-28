import { apiClient } from './apiClient';

export interface StudyMaterial {
  id: number | string;
  title?: string | null;
  subject?: string | null;
  type?: string | null;
  downloadUrl?: string | null;
  uploaded_at?: string | null;
}

export interface NewStudyMaterial {
  title: string;
  subject: string;
  class_name: string;
  uploaded_by: number;
  pdf: File;
}

export function getSafeStudyMaterialDownloadUrl(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

interface ApiResponse {
  success?: boolean;
  message?: string;
}

interface MaterialsResponse extends ApiResponse {
  materials?: StudyMaterial[];
}

interface DeleteMaterialResponse extends ApiResponse {
  file_removed?: boolean;
}

function requireSuccess(response: ApiResponse, endpoint: string): string {
  if (response.success !== true) {
    throw new Error(response.message || `${endpoint} returned an unsuccessful response.`);
  }
  return response.message || 'Study material saved successfully.';
}

export async function fetchStudyMaterials(
  className: string,
  signal: AbortSignal,
): Promise<StudyMaterial[]> {
  const response = await apiClient.get<MaterialsResponse>('/get_study_materials.php', {
    params: { class_name: className, subject: 'All' },
    signal,
  });
  requireSuccess(response.data, 'get_study_materials.php');
  if (!Array.isArray(response.data.materials)) {
    throw new Error('get_study_materials.php returned an invalid materials list.');
  }
  return response.data.materials;
}

export async function uploadStudyMaterial(material: NewStudyMaterial): Promise<string> {
  const formData = new FormData();
  formData.append('pdf', material.pdf, material.pdf.name);
  formData.append('title', material.title);
  formData.append('subject', material.subject);
  formData.append('class_name', material.class_name);
  formData.append('uploaded_by', String(material.uploaded_by));

  const response = await apiClient.post<ApiResponse>('/upload_study_material.php', formData);
  return requireSuccess(response.data, 'upload_study_material.php');
}

export async function deleteStudyMaterial(
  id: number | string,
): Promise<{ message: string; fileRemoved: boolean | undefined }> {
  const body = new URLSearchParams({ material_id: String(id) });
  const response = await apiClient.post<DeleteMaterialResponse>('/delete_study_material.php', body);
  return {
    message: requireSuccess(response.data, 'delete_study_material.php'),
    fileRemoved: response.data.file_removed,
  };
}
