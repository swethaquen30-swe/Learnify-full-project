import { fetchStudentProfile } from './studentProfileService';
import { fetchStudyMaterials, type StudyMaterial } from './studyMaterialsService';

export interface StudentStudyMaterials {
  className: string;
  materials: StudyMaterial[];
}

export async function fetchStudentStudyMaterials(
  studentId: number,
  signal: AbortSignal,
): Promise<StudentStudyMaterials> {
  const profile = await fetchStudentProfile(studentId, signal);
  const className = typeof profile.class_name === 'string' ? profile.class_name.trim() : '';
  if (!className) {
    throw new Error('No class is assigned in your student profile, so class materials cannot be loaded.');
  }

  const materials = await fetchStudyMaterials(className, signal);
  return { className, materials };
}
