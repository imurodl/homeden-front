/**
 * 암호화/복호화 유틸리티
 * hospital_id를 안전하게 암호화/복호화하기 위한 함수들
 */

// 간단한 Base64 기반 암호화/복호화 (실제 운영환경에서는 더 강력한 암호화 사용 권장)
const SECRET_KEY = 'homeden-secure-key-2024';

/**
 * 문자열을 Base64로 인코딩
 */
function toBase64(str) {
  return btoa(encodeURIComponent(str));
}

/**
 * Base64 문자열을 디코딩
 */
function fromBase64(str) {
  try {
    return decodeURIComponent(atob(str));
  } catch (e) {
    return null;
  }
}

/**
 * hospital_id를 암호화
 * @param {string|number} hospitalId - 병원 ID
 * @returns {string} 암호화된 문자열
 */
export function encryptHospitalId(hospitalId) {
  const data = `${hospitalId}|${SECRET_KEY}`;
  return toBase64(data).replace(/[+/=]/g, (m) => {
    return { '+': '-', '/': '_', '=': '.' }[m];
  });
}

/**
 * 암호화된 문자열을 복호화하여 hospital_id 추출
 * @param {string} encryptedId - 암호화된 문자열
 * @returns {string|null} hospital_id 또는 null (실패시)
 */
export function decryptHospitalId(encryptedId) {
  try {
    // URL 안전 문자를 원래대로 복원
    const base64Str = encryptedId.replace(/[-_.]/g, (m) => {
      return { '-': '+', '_': '/', '.': '=' }[m];
    });
    
    const decoded = fromBase64(base64Str);
    if (!decoded) return null;
    
    const parts = decoded.split('|');
    if (parts.length !== 2) return null;
    
    const [hospitalId, key] = parts;
    
    // 보안키 검증
    if (key !== SECRET_KEY) return null;
    
    return hospitalId;
  } catch (error) {
    console.error('복호화 오류:', error);
    return null;
  }
}

/**
 * 문진표 링크 생성
 * @param {string|number} hospitalId - 병원 ID
 * @param {number} questionnaireId - 문진표 ID (기본값: 1)
 * @returns {string} 완전한 문진표 URL
 */
export function generateQuestionnaireLink(hospitalId, questionnaireId = 1) {
  const encryptedId = encryptHospitalId(hospitalId);
  const baseUrl = window.location.origin;
  return `${baseUrl}/questionnaire/${encryptedId}/${questionnaireId}`;
}

/**
 * 링크 유효성 검증
 * @param {string} encryptedId - 암호화된 ID
 * @returns {boolean} 유효성 여부
 */
export function isValidLink(encryptedId) {
  return decryptHospitalId(encryptedId) !== null;
} 