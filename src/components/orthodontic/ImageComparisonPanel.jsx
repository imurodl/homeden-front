/**
 * ImageComparisonPanel
 *-------------------------------------------------------------------------------------------
 * 교정일기 이미지 비교 패널 컴포넌트
 * 현재 이미지와 이전 회차 이미지를 나란히 표시하고 드로잉 기능 제공
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { CardHeader, CardBody } from "@progress/kendo-react-layout";
import { Checkup3DrawBoard } from 'components/report3/Checkup3DrawBoard';

const IMAGE_PANE = [
  {},
  { size: '0px', collapsible: false, resizable: false }
];

const IMAGE_PANEL_HEIGHT = "500px";

// Memoized current image display component
export const CurrentImageDisplay = React.memo(({ 
  imageType, 
  currentImage, 
  updateOrthodonticDiary, 
  handleDataChange,
  currentSelectReportType 
}) => {
  if (!currentImage || !currentImage.path) {
    return (
      <div style={{
        height: IMAGE_PANEL_HEIGHT,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f9fafb',
        borderRadius: '8px'
      }}>
        <div style={{
          textAlign: 'center',
          color: '#6b7280'
        }}>
          <p style={{ fontSize: '14px', marginBottom: '8px' }}>이미지 없음</p>
        </div>
      </div>
    );
  }
  
  return (
    <Checkup3DrawBoard 
      boardId={`current_${imageType}`}  // 현재회차 전용 boardId
      panes={IMAGE_PANE} 
      panelOrientation={"vertical"} 
      drawEditMode={true}
      imageListEditMode={false} 
      showZoomEnable={false}
      images={[currentImage]}
      boardWidth={"100%"} 
      boardHeight={IMAGE_PANEL_HEIGHT}
      imagePath={""}
      imageSizeHeightBase={imageType === 'ceph' ? false : true}
      drawDataMode={true}
      updateData={updateOrthodonticDiary}
      pageType="orthodontic_compare"
      imageWarnings={{}}
      isShowFileName={false}
      onDataChange={handleDataChange}
      currentSelectReportType={currentSelectReportType}
    />
  );
});

CurrentImageDisplay.displayName = 'CurrentImageDisplay';

// Memoized previous image display component
export const PreviousImageDisplay = React.memo(({ 
  imageType, 
  previousImage, 
  hasPreviousSelection,
  handlePreviousDataChange 
}) => {
  if (!previousImage || !previousImage.path) {
    return (
      <div style={{
        height: IMAGE_PANEL_HEIGHT,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f9fafb',
        borderRadius: '8px'
      }}>
        <div style={{
          textAlign: 'center',
          color: '#6b7280'
        }}>
          <p style={{ fontSize: '14px', marginBottom: '8px' }}>
            {
              !hasPreviousSelection 
                ? '회차를 선택해주세요'
                : '해당 회차에 이미지가 없습니다'
            }
          </p>
        </div>
      </div>
    );
  }
  
  return (
    <Checkup3DrawBoard 
      boardId={`previous_${imageType}`}  // 이전회차 전용 boardId
      panes={IMAGE_PANE} 
      panelOrientation={"vertical"} 
      drawEditMode={true}  // 비교회차에서도 드로잉 가능하도록 변경
      imageListEditMode={false} 
      showZoomEnable={false}
      images={[previousImage]}
      boardWidth={"100%"} 
      boardHeight={IMAGE_PANEL_HEIGHT}
      imagePath={""}
      imageSizeHeightBase={imageType === 'ceph' ? false : true}
      drawDataMode={true}
      updateData={() => {}}
      pageType="orthodontic_compare_previous"
      imageWarnings={{}}
      isShowFileName={false}
      onDataChange={handlePreviousDataChange}
      currentSelectReportType={null}
    />
  );
});

PreviousImageDisplay.displayName = 'PreviousImageDisplay';

// Main comparison panel component
export const ImageComparisonPanel = ({ 
  currentImage,
  previousImage,
  imageType,
  currentRound,
  selectedRound,
  updateOrthodonticDiary,
  handleDataChange,
  handlePreviousDataChange,
  currentSelectReportType,
  drawEditMode,
  previousDiaryOptions,
  selectedPreviousDiaryPerType,
  onPreviousDiarySelect
}) => {
  // Splitter의 자식으로 사용되므로 Fragment 대신 배열 반환
  return [
    <div key="current" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <CardHeader style={{
          padding: '16px 20px',
          borderBottom: '1px solid #e5e7eb',
          backgroundColor: '#ffffff'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <h3 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#374151',
              margin: 0
            }}>
              현재 ({currentRound}회차)
            </h3>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              minHeight: '34px'  // select 요소의 높이와 동일하게 설정
            }}>
              {drawEditMode && (
                <span style={{
                  fontSize: '14px',
                  color: '#3b82f6'
                }}>
                  편집 모드
                </span>
              )}
            </div>
          </div>
        </CardHeader>
        <CardBody style={{
          padding: '12px',
          flex: 1,
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{
            flex: 1,
            backgroundColor: '#f9fafb',
            borderRadius: '12px',
            padding: '12px',
            overflow: 'hidden'
          }}>
            <CurrentImageDisplay
              imageType={imageType}
              currentImage={currentImage}
              updateOrthodonticDiary={updateOrthodonticDiary}
              handleDataChange={handleDataChange}
              currentSelectReportType={currentSelectReportType}
            />
          </div>
        </CardBody>
      </div>,

      <div key="previous" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <CardHeader style={{
          padding: '16px 20px',
          borderBottom: '1px solid #e5e7eb',
          backgroundColor: '#ffffff'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%'
          }}>
            <h3 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#374151',
              margin: 0
            }}>
              비교 ({selectedRound ? `${selectedRound}회차` : '선택 필요'})
            </h3>
            <div style={{ minWidth: '200px' }}>
              <select
                value={selectedPreviousDiaryPerType?.[imageType]?.id || ''}
                onChange={(e) => {
                  if (e.target.value === '') {
                    onPreviousDiarySelect(null, imageType);
                  } else {
                    const diary = previousDiaryOptions?.find(d => d.id === parseInt(e.target.value));
                    if (diary) {
                      onPreviousDiarySelect(diary, imageType);
                    }
                  }
                }}
                disabled={!currentImage?.path}
                style={{
                  padding: '6px 10px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px',
                  color: '#374151',
                  backgroundColor: !currentImage?.path ? '#f3f4f6' : '#ffffff',
                  cursor: !currentImage?.path ? 'not-allowed' : 'pointer',
                  outline: 'none',
                  minWidth: '180px'
                }}
              >
                <option value="">회차 선택</option>
                {previousDiaryOptions?.map(diary => (
                  <option key={diary.id} value={diary.id}>
                    {diary.times}회차 ({diary.checkup_date ? diary.checkup_date.split('T')[0] : ''})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardHeader>
        <CardBody style={{
          padding: '12px',
          flex: 1,
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{
            flex: 1,
            backgroundColor: '#f9fafb',
            borderRadius: '12px',
            padding: '12px',
            overflow: 'hidden'
          }}>
            <PreviousImageDisplay
              imageType={imageType}
              previousImage={previousImage}
              hasPreviousSelection={!!selectedRound}
              handlePreviousDataChange={handlePreviousDataChange}
            />
          </div>
        </CardBody>
      </div>
  ];
};