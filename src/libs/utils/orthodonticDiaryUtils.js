/**
 * 교정일기 관련 유틸리티 함수들
 */

import { useOrthodonticDiaryImageStore } from '../stores/useStores';

/**
 * 교정일기 작성 중 메모리 및 sessionStorage 클리어
 * @param {string} diaryId - 교정일기 ID
 */
export const clearOrthodonticDiaryMemory = (diaryId) => {
  // sessionStorage 클리어
  sessionStorage.removeItem('orthodontic_diary_patient');
  sessionStorage.removeItem('orthodontic_diary_checkup');
  sessionStorage.removeItem('orthodontic_diary_compare');
  sessionStorage.removeItem('orthodontic_diary_images_meta');
  sessionStorage.removeItem('orthodontic_diary_compare_images');
  sessionStorage.removeItem('orthodontic_diary_navigation_from');
  
  // Zustand store 초기화 (이미지 스토어)
  const { clearDiaryImages } = useOrthodonticDiaryImageStore.getState();
  if (clearDiaryImages && diaryId) {
    clearDiaryImages(diaryId);
  }
};

/**
 * 현재 교정일기 작성 세션이 있는지 확인
 * @returns {boolean} 세션 존재 여부
 */
export const hasOrthodonticDiarySession = () => {
  return !!(
    sessionStorage.getItem('orthodontic_diary_patient') ||
    sessionStorage.getItem('orthodontic_diary_checkup') ||
    sessionStorage.getItem('orthodontic_diary_compare') ||
    sessionStorage.getItem('orthodontic_diary_images_meta')
  );
};

/**
 * 환자 ID 가져오기 (sessionStorage 또는 diaryData에서)
 * @param {object} diaryData - 교정일기 데이터
 * @returns {string|null} 환자 ID
 */
export const getPatientIdFromSession = (diaryData) => {
  let patientId = diaryData?.patient_id;
  
  if (!patientId) {
    const storedPatient = sessionStorage.getItem('orthodontic_diary_patient');
    if (storedPatient) {
      const parsedPatient = JSON.parse(storedPatient);
      patientId = parsedPatient.patient_id;
    }
  }
  
  return patientId;
};