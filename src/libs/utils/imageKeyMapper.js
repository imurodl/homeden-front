/**
 * 교정일기 이미지 키 매핑 유틸리티
 * 프론트엔드와 백엔드 API 간의 이미지 타입 키 불일치를 해결
 */

/**
 * 프론트엔드 키를 API 키로 변환
 * @param {Object} images - 프론트엔드 형식의 이미지 객체
 * @returns {Object} API 형식으로 변환된 이미지 객체
 */
export const toApiImageKeys = (images) => {
  if (!images || typeof images !== 'object') {
    return {};
  }

  const keyMap = {
    'left_buccal': 'left',
    'right_buccal': 'right',
    'panoramic': 'xray',
    'cephalometric': 'ceph'
  };
  
  const converted = {};
  Object.entries(images).forEach(([key, value]) => {
    const apiKey = keyMap[key] || key;
    converted[apiKey] = value;
  });
  
  return converted;
};

/**
 * API 키를 프론트엔드 키로 변환
 * @param {Object} images - API 형식의 이미지 객체
 * @returns {Object} 프론트엔드 형식으로 변환된 이미지 객체
 */
export const fromApiImageKeys = (images) => {
  if (!images || typeof images !== 'object') {
    return {};
  }

  const keyMap = {
    'left': 'left_buccal',
    'right': 'right_buccal',
    'xray': 'panoramic',
    'ceph': 'cephalometric'
  };
  
  const converted = {};
  Object.entries(images).forEach(([key, value]) => {
    const frontendKey = keyMap[key] || key;
    converted[frontendKey] = value;
  });
  
  return converted;
};