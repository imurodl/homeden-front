/**
 * ImageTypeSelector
 *-------------------------------------------------------------------------------------------
 * 교정일기 이미지 타입 선택 탭 컴포넌트
 * 구강내사진, 구외사진, X-ray 그룹별로 이미지 탭 제공
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';

const IMAGE_TYPE_LABELS = {
  // 구강내사진
  'maxilla': '상악',
  'mandible': '하악',
  'frontal': '정면',
  'left': '좌측면',
  'right': '우측면',
  'overjet': 'Overjet',
  'overbite': 'Overbite',
  // 구외사진
  'face-frontal': '정면',
  'smile': '스마일',
  'degree45': '45도',
  'profile': '측면',
  // X-ray
  'panoramic': 'Panoramic',
  'ceph-lateral': 'Cephalometric 측면',
  'ceph-frontal': 'Cephalometric 정면',
  'other-xray-1': '기타 1',
  'other-xray-2': '기타 2',
  'other-xray-3': '기타 3',
  'other-xray-4': '기타 4'
};

// 이미지 그룹 정의
const IMAGE_GROUPS = {
  intraoral: {
    label: '구강내사진',
    types: ['maxilla', 'mandible', 'frontal', 'left', 'right', 'overjet', 'overbite']
  },
  extraoral: {
    label: '구외사진',
    types: ['face-frontal', 'smile', 'degree45', 'profile']
  },
  xray: {
    label: 'X-ray',
    types: ['panoramic', 'ceph-lateral', 'ceph-frontal', 'other-xray-1', 'other-xray-2', 'other-xray-3', 'other-xray-4']
  }
};

export const ImageTypeSelector = ({ 
  currentImages, 
  selectedTab, 
  onTabSelect,
  style = {} 
}) => {
  // 이미지를 그룹별로 분류 - Hook은 조건문 전에 호출
  const groupedImages = React.useMemo(() => {
    const groups = {
      intraoral: [],
      extraoral: [],
      xray: []
    };

    if (currentImages && currentImages.length > 0) {
      currentImages.forEach((image, index) => {
        // 각 그룹에서 해당 타입을 찾음
        for (const [groupKey, groupData] of Object.entries(IMAGE_GROUPS)) {
          if (groupData.types.includes(image.type)) {
            groups[groupKey].push({ ...image, index });
            break;
          }
        }
      });
    }

    return groups;
  }, [currentImages]);

  // 조건부 렌더링은 Hook 호출 이후에
  if (!currentImages || currentImages.length === 0) {
    return null;
  }

  return (
    <div style={{
      display: 'flex',
      gap: '16px',
      padding: '16px',
      borderBottom: '1px solid #e5e7eb',
      backgroundColor: '#f9fafb',
      borderRadius: '8px 8px 0 0',
      overflowX: 'auto',
      ...style
    }}>
      {Object.entries(IMAGE_GROUPS).map(([groupKey, groupData]) => {
        const groupImages = groupedImages[groupKey];
        if (!groupImages || groupImages.length === 0) return null;

        return (
          <div key={groupKey} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{
              fontSize: '13px',
              fontWeight: '700',
              color: '#ffffff',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              whiteSpace: 'nowrap',
              padding: '6px 14px',
              borderRadius: '20px',
              background: groupKey === 'intraoral' 
                ? 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' 
                : groupKey === 'extraoral'
                ? 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'
                : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              boxShadow: '0 2px 8px ' + (
                groupKey === 'intraoral' 
                  ? 'rgba(59, 130, 246, 0.3)' 
                  : groupKey === 'extraoral'
                  ? 'rgba(139, 92, 246, 0.3)'
                  : 'rgba(245, 158, 11, 0.3)'
              ),
              marginRight: '4px'
            }}>
              {groupData.label}
            </div>
            <div style={{
              display: 'flex',
              gap: '8px'
            }}>
              {groupImages.map((image) => (
                <button
                  key={image.type || image.index}
                  onClick={() => onTabSelect(image.index)}
                  style={{
                    padding: '8px 16px',
                    border: selectedTab === image.index ? '2px solid #e0e7ff' : '1px solid #e5e7eb',
                    borderRadius: '8px',
                    backgroundColor: selectedTab === image.index ? '#f0f4ff' : '#ffffff',
                    color: selectedTab === image.index ? '#4f46e5' : '#374151',
                    fontSize: '14px',
                    fontWeight: selectedTab === image.index ? '600' : '500',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    boxShadow: selectedTab === image.index 
                      ? '0 1px 3px rgba(79, 70, 229, 0.1)' 
                      : '0 1px 2px rgba(0, 0, 0, 0.05)',
                    transform: selectedTab === image.index ? 'translateY(-1px)' : 'translateY(0)'
                  }}
                  onMouseEnter={(e) => {
                    if (selectedTab !== image.index) {
                      e.target.style.backgroundColor = '#f3f4f6';
                      e.target.style.transform = 'translateY(-1px)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedTab !== image.index) {
                      e.target.style.backgroundColor = '#ffffff';
                      e.target.style.transform = 'translateY(0)';
                    }
                  }}
                >
                  {IMAGE_TYPE_LABELS[image.type] || image.type}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};