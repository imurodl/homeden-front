/**
 * OrthodonticDiaryCompare
 *-------------------------------------------------------------------------------------------
 * 교정일기 이미지 비교 및 코멘트 작성 페이지
 * 이번 촬영 사진과 이전 치료 사진을 비교하고 코멘트 작성
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useParams, useNavigate } from "react-router-dom";

import {
  Card,
  CardHeader,
  CardBody,
} from "@progress/kendo-react-layout";
import { Splitter } from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { DropDownList } from "@progress/kendo-react-dropdowns";
import { TabStrip, TabStripTab } from "@progress/kendo-react-layout";
import { MessageDialog } from 'components/common/MessageDialog';
import { EditorCustom2 } from 'components/common/EditorCustom2';
import { Notification, NotificationGroup } from "@progress/kendo-react-notification";
import { Fade } from "@progress/kendo-react-animation";
import { 
  useGet,usePut,usePost,
  useLoginInfoStore, useSelectHospitalStore, useSelectHospitalIsLinkedStore,useSelectHospitalIdStore,
  FullLoading, 
  getFormatDate,
  isEmptyObject
} from 'libs';
import config from '../../config/env';

import { OrthodonticTopBar } from 'components/orthodontic/OrthodonticTopBar'

/* 프레임 판넬  (좌:우) - 5:5 비율 */
const FRAME_PANE = [
	{ size: "50%", collapsible: false, resizable: false},
	{ }
];

// 이미지 타입별 라벨
const IMAGE_TYPE_LABELS = {
  'upper_occlusal': '상악교합면',
  'lower_occlusal': '하악교합면',
  'frontal': '정면',
  'left_buccal': '좌측',
  'right_buccal': '우측',
  'panoramic': '파노라마',
  'cephalometric': '세팔로'
};

// 코멘트 템플릿 예시
const COMMENT_TEMPLATES = [
  { id: 1, category: '치료중', text: '치료 경과가 매우 양호합니다. 현재 계획대로 진행되고 있습니다.' },
  { id: 2, category: '치료중', text: '구강 위생 관리에 더 신경 써주시기 바랍니다. 치태가 일부 관찰됩니다.' },
  { id: 3, category: '치료중', text: '와이어를 조정하였습니다. 2-3일간 약간의 불편감이 있을 수 있습니다.' },
  { id: 4, category: '치료중', text: '치아 이동이 순조롭게 진행되고 있습니다. 다음 내원시 추가 조정 예정입니다.' },
  { id: 5, category: '치료중', text: '브라켓 주변 청결 상태가 개선되었습니다. 계속 유지해주세요.' },
  { id: 6, category: '개선사항', text: '교정 장치 주변 음식물이 끼지 않도록 주의해주세요.' },
  { id: 7, category: '개선사항', text: '다음 내원 시까지 고무줄을 꾸준히 착용해주세요.' },
  { id: 8, category: '주의사항', text: '딱딱하거나 끈적이는 음식은 피해주세요.' }
];

export const OrthodonticDiaryCompare = () => {
  const {diaryId} = useParams();
  const navigate = useNavigate();
  const {loginInfo} = useLoginInfoStore();
  const {selectHospital} = useSelectHospitalStore();
  const {selectHospitalIsLinked} = useSelectHospitalIsLinkedStore();
  const {selectHospitalId} = useSelectHospitalIdStore();
  const [isOpenPermission, setIsOpenPermission] = React.useState(true); 

  const [msg, setMsg] = React.useState({visible:false});
  const [splitterPanes, setSplitterPanes] = React.useState(FRAME_PANE);
  const [hasUnsavedChanges, setHasUnsavedChanges] = React.useState(false);
  
  // 상태 관리
  const [selectedTab, setSelectedTab] = React.useState(0);
  const [currentImages, setCurrentImages] = React.useState([]);
  const [previousDiaries, setPreviousDiaries] = React.useState([]);
  const [selectedPreviousDiary, setSelectedPreviousDiary] = React.useState(null);
  const [selectedPreviousImage, setSelectedPreviousImage] = React.useState(null);
  const [previousDiaryImages, setPreviousDiaryImages] = React.useState([]);
  const [currentImageIndex, setCurrentImageIndex] = React.useState(0);
  const [comment, setComment] = React.useState('');
  const [selectedTemplate, setSelectedTemplate] = React.useState(null);
  const [comparisons, setComparisons] = React.useState([]);
  const [showNotification, setShowNotification] = React.useState(false);

  const onSplitterChange = (event) => {
    setSplitterPanes(event.newState);
  };

  /* 현재 교정일기 데이터 조회 (임시로 스마트 검진 API 사용) */
  const { data: currentData, isLoading: isCurrentLoading } = useGet(
    `/v1/dentist/checkup3-report/report/${diaryId}`,
    [`getCurrentOrthodonticDiary`,diaryId],
    0,true,false
  );

  /* 이전 교정일기 목록 조회 (임시로 스마트 검진 목록 API 사용) */
  const { data: previousData, isLoading: isPreviousLoading } = useGet(
    `/v1/dentist/checkup3-report/report-list-summary1/${selectHospitalId}`,
    [`getPreviousOrthodonticDiaries`,selectHospitalId],
    0,true,false
  );

  /* 현재 이미지 설정 */
  React.useEffect(() => {
    if(currentData?.success && currentData?.data) {
      const data = currentData.data;
      const images = [];
      
      // checkup_image에서 구강 이미지 추출
      if(data.checkup_image) {
        const checkupImages = JSON.parse(data.checkup_image || '{}');
        Object.entries(checkupImages).forEach(([key, value]) => {
          if(value && (value.file_url || value.url)) {
            images.push({
              type: value.type || key,
              url: value.file_url || value.url,
              label: IMAGE_TYPE_LABELS[value.type || key] || key
            });
          }
        });
      }
      
      // additional_image에서 X-ray 이미지 추출
      if(data.additional_image) {
        const additionalImages = JSON.parse(data.additional_image || '[]');
        additionalImages.forEach(img => {
          if(img && (img.file_url || img.url)) {
            images.push({
              type: img.filename || img.type || 'xray',
              url: img.file_url || img.url,
              label: IMAGE_TYPE_LABELS[img.filename || img.type] || 'X-ray'
            });
          }
        });
      }
      
      setCurrentImages(images);
    }
  }, [currentData]);

  /* 이전 교정일기 목록 설정 (현재 환자의 이전 기록만 필터링) */
  React.useEffect(() => {
    if(previousData?.success && previousData?.data && currentData?.data) {
      const currentPatientId = currentData.data.patient_id;
      const filtered = previousData.data
        .filter(item => 
          item.patient_id === currentPatientId && 
          item.id !== parseInt(diaryId) &&
          item.checkup_status === 2 // 전송완료된 것만
        )
        .map(item => ({
          ...item,
          label: `${getFormatDate(item.created, "yyyy/MM/dd")} - ${item.dentist_name || '담당의'}`
        }));
      
      setPreviousDiaries(filtered);
    }
  }, [previousData, currentData, diaryId]);

  /* 이전 교정일기 선택 시 해당 이미지 로드 */
  const handlePreviousDiarySelect = async (diary) => {
    if(!diary) return;
    
    try {
      // 선택한 이전 교정일기의 상세 데이터 조회
                  const response = await fetch(`${config.API_BASE_URL}/common/v1/dentist/checkup3-report/report/${diary.id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('HOMEDEN_ACCESS_TOKEN')}`
        }
      });
      
      const result = await response.json();
      
      if(result.success && result.data) {
        const data = result.data;
        const images = [];
        
        // 이전 일기의 이미지 추출 (현재와 동일한 방식)
        if(data.checkup_image) {
          const checkupImages = JSON.parse(data.checkup_image || '{}');
          Object.entries(checkupImages).forEach(([key, value]) => {
            if(value && (value.file_url || value.url)) {
              images.push({
                type: value.type || key,
                url: value.file_url || value.url,
                label: IMAGE_TYPE_LABELS[value.type || key] || key
              });
            }
          });
        }
        
        // additional_image에서 X-ray 이미지 추출
        if(data.additional_image) {
          const additionalImages = JSON.parse(data.additional_image || '[]');
          additionalImages.forEach(img => {
            if(img && (img.file_url || img.url)) {
              images.push({
                type: img.filename || img.type || 'xray',
                url: img.file_url || img.url,
                label: IMAGE_TYPE_LABELS[img.filename || img.type] || 'X-ray'
              });
            }
          });
        }
        
        // 현재 선택된 이미지와 같은 타입의 이미지 자동 선택
        const currentType = currentImages[currentImageIndex]?.type;
        const sameTypeImage = images.find(img => img.type === currentType);
        
        setSelectedPreviousDiary(diary);
        setPreviousDiaryImages(images);
        setSelectedPreviousImage(sameTypeImage || images[0]);
      }
    } catch (error) {
      console.error('이전 교정일기 로드 실패:', error);
      setMsg({visible: true, title: "오류", msg: "이전 교정일기를 불러오는데 실패했습니다."});
    }
  };

  /* 템플릿 선택 시 코멘트에 추가 */
  const handleTemplateSelect = (template) => {
    if(template) {
      // 기존 코멘트가 있으면 줄바꿈 후 추가, 없으면 그대로 추가
      const newComment = comment.trim() ? `${comment}\n${template.text}` : template.text;
      setComment(newComment);
      setSelectedTemplate(null); // 선택 후 드롭다운 초기화
      setHasUnsavedChanges(true);
      
      // 추가 알림 표시
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 2000);
    }
  };

  /* 코멘트 변경 */
  const handleCommentChange = (value) => {
    setComment(value);
    setHasUnsavedChanges(true);
  };

  /* 비교 정보 저장 */
  const saveComparison = () => {
    if(!currentImages[currentImageIndex] || !comment.trim()) {
      setMsg({visible: true, title: "알림", msg: "코멘트를 입력해주세요."});
      return;
    }

    const newComparison = {
      currentImage: currentImages[currentImageIndex],
      previousImage: selectedPreviousImage,
      previousDiary: selectedPreviousDiary,
      comment: comment,
      timestamp: new Date().toISOString()
    };

    setComparisons([...comparisons, newComparison]);
    
    // 다음 이미지로 이동
    if(currentImageIndex < currentImages.length - 1) {
      setCurrentImageIndex(currentImageIndex + 1);
      setComment('');
      setSelectedTemplate(null);
      setSelectedPreviousImage(null);
    } else {
      setMsg({visible: true, title: "완료", msg: "모든 이미지의 비교가 완료되었습니다."});
    }
  };

  /* 저장 */
  const onSave = React.useCallback(async () => {
    try {
      // 저장 로직 구현 (임시)
      console.log('저장할 비교 데이터:', comparisons);
      
      setMsg({visible: true, title: "저장 완료", msg: "비교 및 코멘트가 저장되었습니다."});
      setHasUnsavedChanges(false);
      
    } catch (error) {
      setMsg({visible: true, title: "저장 실패", msg: "저장 중 오류가 발생했습니다."});
    }
  }, [comparisons]);

  if (isCurrentLoading || isPreviousLoading) {return (<FullLoading />)} 

  return  (
    <>
     <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
     
     {/* 템플릿 추가 알림 */}
     <NotificationGroup
       style={{
         position: 'fixed',
         bottom: 20,
         right: 20,
         zIndex: 10000
       }}
     >
       <Fade transitionEnterDuration={250} transitionExitDuration={250}>
         {showNotification && (
           <Notification
             type={{ style: 'success', icon: true }}
             closable={false}
           >
             <span>템플릿이 추가되었습니다!</span>
           </Notification>
         )}
       </Fade>
     </NotificationGroup>
     
     <Card className='treatment-card' style={{margin: '15px', padding: '10px', display: 'flex', flex: 1}}>
      <CardHeader className='p-0'>
      { (selectHospitalIsLinked && isOpenPermission) &&
        <OrthodonticTopBar 
          diaryData={currentData?.data} 
          step={"compare"} 
          onSave={onSave}
          hasUnsavedChanges={hasUnsavedChanges}
        /> 
      }
      </CardHeader>		

      <CardBody className='p-0 d-flex flex-column'>    
      { (selectHospitalIsLinked && isOpenPermission) ? 
      (
        <>
          {/* 이미지 비교 영역 */}
          <Splitter
            style={{ width: "100%", height: "500px", marginBottom: '20px' }}
            panes={splitterPanes}
            onChange={onSplitterChange}
          >
            {/* 왼쪽: 현재 이미지 */}
            <div className="comparison-panel current">
              <div className="panel-header">
                <h3>이번 촬영</h3>
                <span className="date-label">
                  {currentData?.data?.created ? getFormatDate(currentData.data.created, "yyyy/MM/dd") : '-'}
                </span>
              </div>
              
              {/* 이미지 탭 */}
              <TabStrip selected={currentImageIndex} onSelect={(e) => setCurrentImageIndex(e.selected)}>
                {currentImages.map((img, index) => (
                  <TabStripTab key={index} title={img.label}>
                    <div className="image-viewer">
                      {img.url ? (
                        <img 
                          src={img.url} 
                          alt={img.label}
                          style={{ 
                            maxWidth: '100%', 
                            maxHeight: '400px',
                            objectFit: 'contain' 
                          }}
                        />
                      ) : (
                        <div className="no-image">
                          <span>이미지 없음</span>
                        </div>
                      )}
                    </div>
                  </TabStripTab>
                ))}
              </TabStrip>
            </div>

            {/* 오른쪽: 이전 이미지 선택 */}
            <div className="comparison-panel previous">
              <div className="panel-header">
                <h3>이전 치료 사진</h3>
                <DropDownList
                  data={previousDiaries}
                  textField="label"
                  dataItemKey="id"
                  value={selectedPreviousDiary}
                  onChange={(e) => handlePreviousDiarySelect(e.target.value)}
                  placeholder="이전 교정일기 선택..."
                  style={{ width: '250px' }}
                />
              </div>
              
              <div className="image-viewer">
                {selectedPreviousImage?.url ? (
                  <img 
                    src={selectedPreviousImage.url} 
                    alt={selectedPreviousImage.label}
                    style={{ 
                      maxWidth: '100%', 
                      maxHeight: '400px',
                      objectFit: 'contain' 
                    }}
                  />
                ) : (
                  <div className="no-image">
                    <span>이전 교정일기를 선택해주세요</span>
                  </div>
                )}
              </div>

              {/* 이전 이미지 썸네일 목록 */}
              {selectedPreviousDiary && previousDiaryImages.length > 0 && (
                <div className="thumbnail-list">
                  <h4>이전 사진 목록</h4>
                  <div className="thumbnails">
                    {previousDiaryImages.map((img, index) => (
                      <div
                        key={index}
                        className={`thumbnail ${selectedPreviousImage?.type === img.type ? 'active' : ''}`}
                        onClick={() => setSelectedPreviousImage(img)}
                        title={img.label}
                      >
                        <img 
                          src={img.url} 
                          alt={img.label}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover'
                          }}
                        />
                        <div className="thumbnail-label">{img.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Splitter>

          {/* 코멘트 작성 영역 */}
          <Card style={{ marginTop: '20px' }}>
            <CardHeader>
              <h3 style={{ margin: 0, fontSize: '18px' }}>비교 소견 작성</h3>
            </CardHeader>
            <CardBody>
              {/* 템플릿 선택 */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    상용구 템플릿 
                    <span style={{ 
                      backgroundColor: '#10b981', 
                      color: 'white', 
                      fontSize: '11px', 
                      padding: '1px 4px', 
                      borderRadius: '3px',
                      fontWeight: '600'
                    }}>
                      +
                    </span>
                  </span>
                  <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: '400', marginLeft: '8px' }}>
                    (선택 시 코멘트에 추가됩니다)
                  </span>
                </label>
                <DropDownList
                  data={COMMENT_TEMPLATES}
                  textField="text"
                  dataItemKey="id"
                  value={selectedTemplate}
                  onChange={(e) => handleTemplateSelect(e.target.value)}
                  placeholder="템플릿을 선택하여 추가..."
                  style={{ width: '100%', maxWidth: '500px' }}
                  optionPrefix={(props) => {
                    if (props.dataItem) {
                      return (
                        <span style={{ 
                          fontSize: '11px', 
                          color: '#6b7280',
                          marginRight: '8px',
                          fontWeight: '600'
                        }}>
                          [{props.dataItem.category}]
                        </span>
                      );
                    }
                    return null;
                  }}
                />
              </div>

              {/* 코멘트 에디터 */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                  코멘트
                </label>
                <EditorCustom2
                  data={comment}
                  onChange={handleCommentChange}
                  height="200px"
                  hideToolBar={false}
                  resizable={false}
                />
              </div>

              {/* 액션 버튼 */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: '14px', color: '#6b7280' }}>
                  현재 이미지: {currentImageIndex + 1} / {currentImages.length}
                </div>
                
                <div style={{ display: 'flex', gap: '12px' }}>
                  {currentImageIndex > 0 && (
                    <Button
                      onClick={() => setCurrentImageIndex(currentImageIndex - 1)}
                      fillMode="outline"
                    >
                      이전 이미지
                    </Button>
                  )}
                  
                  <Button
                    onClick={saveComparison}
                    themeColor="primary"
                    disabled={!comment.trim()}
                  >
                    {currentImageIndex < currentImages.length - 1 ? '다음 이미지' : '비교 완료'}
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* 저장된 비교 목록 */}
          {comparisons.length > 0 && (
            <Card style={{ marginTop: '20px' }}>
              <CardHeader>
                <h3 style={{ margin: 0, fontSize: '18px' }}>저장된 비교 ({comparisons.length})</h3>
              </CardHeader>
              <CardBody>
                <div className="comparison-list">
                  {comparisons.map((comp, index) => (
                    <div key={index} className="comparison-item">
                      <div className="comparison-info">
                        <span className="image-type">{comp.currentImage.label}</span>
                        {comp.previousDiary && (
                          <span className="vs-label">
                            vs {getFormatDate(comp.previousDiary.created, "yyyy/MM/dd")}
                          </span>
                        )}
                      </div>
                      <div className="comparison-comment">{comp.comment}</div>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          )}
        </>
      ) : (
          <div className="hospital-access-denied">
            <div className="access-denied-icon">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 15H12.01M12 12V9M5.07183 19H18.9282C20.4678 19 21.4301 17.3333 20.6603 16L13.7321 4C12.9623 2.66667 11.0378 2.66667 10.268 4L3.33978 16C2.56998 17.3333 3.53223 19 5.07183 19Z" 
                  stroke="#ff3a5f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h3 className="access-denied-title">소속 의료기관 접근 권한이 없습니다</h3>
            <p className="access-denied-description">
              HomeDen 교정일기 서비스는 해당 의료기관의 소속 의사 및 직원만 이용 가능합니다.<br/>
              소속 등록이 필요하신 경우 관리자에게 문의해주세요.
            </p>
          </div>
      )}
      </CardBody>
      </Card>
      
      {/* 커스텀 스타일 */}
      <style jsx="true">{`
        .comparison-panel {
          display: flex;
          flex-direction: column;
          height: 100%;
          background-color: #f9fafb;
          border-radius: 8px;
          overflow: hidden;
        }
        
        .comparison-panel.current {
          border-right: 2px solid #e5e7eb;
        }
        
        .panel-header {
          padding: 16px;
          background-color: white;
          border-bottom: 1px solid #e5e7eb;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .panel-header h3 {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
          color: #111827;
        }
        
        .date-label {
          font-size: 14px;
          color: #6b7280;
          font-weight: 500;
        }
        
        .image-viewer {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background-color: white;
          min-height: 300px;
        }
        
        .no-image {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          background-color: #f3f4f6;
          border-radius: 8px;
          color: #9ca3af;
          font-size: 16px;
        }
        
        .thumbnail-list {
          padding: 16px;
          background-color: white;
          border-top: 1px solid #e5e7eb;
        }
        
        .thumbnail-list h4 {
          margin: 0 0 12px 0;
          font-size: 14px;
          font-weight: 600;
          color: #374151;
        }
        
        .thumbnails {
          display: flex;
          gap: 8px;
          overflow-x: auto;
          padding: 4px 0;
        }
        
        .thumbnails::-webkit-scrollbar {
          height: 6px;
        }
        
        .thumbnails::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 3px;
        }
        
        .thumbnails::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }
        
        .thumbnails::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
        
        .thumbnail {
          flex-shrink: 0;
          width: 80px;
          height: 80px;
          border-radius: 6px;
          overflow: hidden;
          cursor: pointer;
          border: 2px solid transparent;
          transition: all 0.2s ease;
          position: relative;
          background-color: #f9fafb;
        }
        
        .thumbnail:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
          border-color: #e0e7ff;
        }
        
        .thumbnail.active {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        
        .thumbnail .thumbnail-label {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
          color: white;
          padding: 4px 6px;
          font-size: 11px;
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        .comparison-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .comparison-item {
          padding: 12px;
          background-color: #f9fafb;
          border-radius: 6px;
          border: 1px solid #e5e7eb;
        }
        
        .comparison-info {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
        }
        
        .image-type {
          font-weight: 600;
          color: #111827;
        }
        
        .vs-label {
          font-size: 14px;
          color: #6b7280;
        }
        
        .comparison-comment {
          font-size: 14px;
          color: #374151;
          line-height: 1.5;
        }
        
        .hospital-access-denied {
          text-align: center;
          padding: 60px 20px;
        }
        
        .access-denied-icon {
          margin-bottom: 24px;
        }
        
        .access-denied-title {
          font-size: 24px;
          font-weight: 600;
          color: #111827;
          margin-bottom: 12px;
        }
        
        .access-denied-description {
          font-size: 16px;
          color: #6b7280;
          line-height: 1.5;
        }
      `}</style>
    </>
  );
}