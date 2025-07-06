/**
 * OrthodonticDiaryUpload
 *-------------------------------------------------------------------------------------------
 * 교정일기 사진 업로드 페이지
 * 앱에서 업로드한 사진 표시 및 웹에서 추가 업로드/수정/삭제 기능
 *-------------------------------------------------------------------------------------------
 */
import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  CardBody,
} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { Upload } from '@progress/kendo-react-upload';
import { Dialog, DialogActionsBar } from '@progress/kendo-react-dialogs';
import {
  EyeIcon, TrashIcon
} from 'components/icons/Icons';

import { MessageDialog } from 'components/common/MessageDialog';
import { OrthodonticTopBar } from 'components/orthodontic/OrthodonticTopBar';
import { 
  useGet,
  useLoginInfoStore,
  useSelectHospitalIsLinkedStore,
  FullLoading,
  useOrthodonticDiaryImageStore
} from 'libs';

// 사진 타입 정의
const PHOTO_TYPES = {
  'upper_occlusal': { label: '상악', order: 1 },
  'lower_occlusal': { label: '하악', order: 2 },
  'frontal': { label: '정면', order: 3 },
  'left_buccal': { label: '좌측면', order: 4 },
  'right_buccal': { label: '우측면', order: 5 },
  'panoramic': { label: 'Panoramic', order: 6 },
  'cephalometric': { label: 'Cephalometric', order: 7 }
};

// 사진 업로드 카드 컴포넌트
const PhotoUploadCard = ({ type, photo, onUpload, onDelete, onView }) => {
  const fileInputRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  
  const handleCardClick = () => {
    if (!photo) {
      fileInputRef.current?.click();
    }
  };
  
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      onUpload(type, file);
    }
  };
  
  // 드래그 이벤트 핸들러
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!photo) {
      setIsDragging(true);
    }
  };
  
  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (!photo) {
      const files = e.dataTransfer.files;
      if (files && files.length > 0) {
        const file = files[0];
        if (file.type.startsWith('image/')) {
          onUpload(type, file);
        } else {
          alert('이미지 파일만 업로드 가능합니다.');
        }
      }
    }
  };
  
  const isXrayType = type === 'panoramic' || type === 'cephalometric';
  
  return (
    <div 
      className="photo-upload-card"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleCardClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{
        position: 'relative',
        border: isDragging ? '2px dashed #3b82f6' : '1px solid #e5e7eb',
        borderRadius: '8px',
        overflow: 'hidden',
        cursor: photo ? 'default' : 'pointer',
        transition: 'all 0.2s ease',
        backgroundColor: photo ? '#ffffff' : (isDragging ? '#eff6ff' : '#fffbeb'),
        transform: (isHovered || isDragging) && !photo ? 'translateY(-2px)' : 'translateY(0)',
        boxShadow: (isHovered || isDragging) && !photo ? '0 4px 12px rgba(0, 0, 0, 0.1)' : 'none',
        aspectRatio: type === 'panoramic' ? '16/9' : (type === 'cephalometric' ? '1/1' : '4/3'),
        minHeight: isXrayType ? '180px' : '160px',
        width: '100%'
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
      
      {photo ? (
        <>
          <img 
            src={photo.url || photo.preview} 
            alt={PHOTO_TYPES[type].label}
            style={{
              width: '100%',
              height: '100%',
              objectFit: isXrayType ? 'contain' : 'cover'
            }}
          />
          {isHovered && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}>
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  onView(photo);
                }}
                themeColor="info"
                size="small"
                style={{
                  backgroundColor: 'rgba(59, 130, 246, 0.9)',
                  border: 'none',
                  color: 'white'
                }}
              >
                <EyeIcon size={14} style={{ marginRight: '4px' }} /> 보기
              </Button>
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(type);
                }}
                themeColor="error"
                size="small"
                style={{
                  backgroundColor: 'rgba(239, 68, 68, 0.9)',
                  border: 'none',
                  color: 'white'
                }}
              >
                <TrashIcon size={14} style={{ marginRight: '4px' }} /> 삭제
              </Button>
            </div>
          )}
        </>
      ) : (
        <div style={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            backgroundColor: isDragging ? '#dbeafe' : '#f3f4f6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '8px',
            transition: 'all 0.2s ease'
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke={isDragging ? "#3b82f6" : "#6b7280"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M7 10L12 15L17 10" stroke={isDragging ? "#3b82f6" : "#6b7280"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 15V3" stroke={isDragging ? "#3b82f6" : "#6b7280"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <p style={{
            fontSize: '12px',
            fontWeight: '500',
            color: isDragging ? '#1e40af' : '#374151',
            marginBottom: '4px'
          }}>
            {isDragging ? '여기에 놓으세요' : '이미지 첨부'}
          </p>
          <p style={{
            fontSize: '11px',
            color: isDragging ? '#3b82f6' : '#9ca3af'
          }}>
            {isDragging ? '이미지를 놓아주세요' : `${PHOTO_TYPES[type].label} - 클릭 또는 드래그`}
          </p>
        </div>
      )}
    </div>
  );
};


export const OrthodonticDiaryUpload = () => {
  const { id: paramId } = useParams();
  const {loginInfo} = useLoginInfoStore();
  const {selectHospitalIsLinked} = useSelectHospitalIsLinkedStore();
  const [msg, setMsg] = useState({visible: false});
  const [photos, setPhotos] = useState({});
  const [viewPhoto, setViewPhoto] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isOpenPermission, setIsOpenPermission] = useState(true);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [pendingPhotos, setPendingPhotos] = useState([]);
  const [isDraggingBulk, setIsDraggingBulk] = useState(false);
  
  // 임시로 교정일기 ID 생성 (실제로는 API에서 받아야 함)
  const id = paramId || `temp_diary_${Date.now()}`;
  
  // Zustand store 사용
  const { setDiaryImages, getDiaryImages } = useOrthodonticDiaryImageStore();

  // 기존 데이터 조회 (임시 ID가 아닌 경우에만)
  const { data: diaryData, isLoading: isDataLoading } = useGet(
    `/v1/dentist/orthodontic-diary/${id}`,
    [`getOrthodonticDiary`, id],
    0,
    !id.startsWith('temp_'), // 임시 ID가 아닌 경우에만 API 호출
    false
  );

  // 기존 사진 데이터 로드
  useEffect(() => {
    // 먼저 store에서 이미지 확인
    const storedImages = getDiaryImages(id);
    
    if (storedImages && Object.keys(storedImages).length > 0) {
      setPhotos(storedImages);
    } else if (diaryData?.data?.photos) {
      // store에 없으면 API 데이터 사용
      const loadedPhotos = {};
      diaryData.data.photos.forEach(photo => {
        if (photo.type && PHOTO_TYPES[photo.type]) {
          loadedPhotos[photo.type] = {
            id: photo.id,
            url: photo.url,
            hasAiResult: photo.has_ai_result || false
          };
        }
      });
      setPhotos(loadedPhotos);
      // store에도 저장
      if (Object.keys(loadedPhotos).length > 0) {
        setDiaryImages(id, loadedPhotos);
      }
    }
    
    // 환자 정보를 sessionStorage에 저장
    if (diaryData?.data) {
      const patientInfo = {
        patient_id: diaryData.data.patient_id,
        patient_name: diaryData.data.patient_name || diaryData.data.parent_name || "홍길동",
        patient_phone: diaryData.data.patient_phone || "010-0000-0000",
        child_name: diaryData.data.child_name,
        parent_name: diaryData.data.parent_name || "홍길동"
      };
      sessionStorage.setItem('orthodontic_diary_patient', JSON.stringify(patientInfo));
    }
  }, [diaryData, id]);
  
  // 사진 업로드 핸들러
  const handlePhotoUpload = (type, file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setPhotos(prev => {
        const newPhotos = {
          ...prev,
          [type]: {
            file,
            preview: e.target.result,
            url: e.target.result,  // url도 추가
            hasAiResult: false
          }
        };
        
        // Zustand store에 이미지 저장
        console.log('Saving to Zustand store:', type, newPhotos[type]);
        setDiaryImages(id, newPhotos);
        
        // sessionStorage에는 메타데이터만 저장
        const photoDataForStorage = Object.entries(newPhotos).map(([photoType, photo]) => ({
          type: photoType,
          id: photo.id || `temp_${Date.now()}_${photoType}`,
          hasFile: !!photo.file || !!photo.url,
          fileName: photo.file?.name || photoType,
          size: photo.file?.size || 0,
          hasAiResult: photo.hasAiResult || false
        }));
        
        sessionStorage.setItem('orthodontic_diary_photos_meta', JSON.stringify({
          diaryId: id,
          photos: photoDataForStorage,
          updatedAt: new Date().toISOString()
        }));
        
        return newPhotos;
      });
      setHasUnsavedChanges(true);
    };
    reader.readAsDataURL(file);
  };
  
  // 사진 삭제 핸들러
  const handlePhotoDelete = (type) => {
    setPhotos(prev => {
      const newPhotos = { ...prev };
      delete newPhotos[type];
      
      // Zustand store에 이미지 저장
      setDiaryImages(id, newPhotos);
      
      // sessionStorage에는 메타데이터만 저장
      const photoDataForStorage = Object.entries(newPhotos).map(([photoType, photo]) => ({
        type: photoType,
        id: photo.id || `temp_${Date.now()}_${photoType}`,
        hasFile: !!photo.file || !!photo.url,
        fileName: photo.file?.name || photoType,
        size: photo.file?.size || 0,
        hasAiResult: photo.hasAiResult || false
      }));
      
      sessionStorage.setItem('orthodontic_diary_photos_meta', JSON.stringify({
        diaryId: id,
        photos: photoDataForStorage,
        updatedAt: new Date().toISOString()
      }));
      
      return newPhotos;
    });
    setHasUnsavedChanges(true);
  };

  // 저장 핸들러
  const handleSave = async () => {
    try {
      // FormData 생성
      const formData = new FormData();
      
      // 새로 업로드된 파일들 추가
      const newPhotos = [];
      Object.entries(photos).forEach(([type, photo]) => {
        if (photo.file) {
          formData.append('files', photo.file);
          newPhotos.push(type);
        }
      });
      
      // 기존 사진 ID들 추가
      const existingPhotoIds = Object.entries(photos)
        .filter(([, photo]) => photo.id && !photo.file)
        .map(([, photo]) => photo.id);
      
      formData.append('existingPhotoIds', JSON.stringify(existingPhotoIds));
      formData.append('newPhotoTypes', JSON.stringify(newPhotos));
      
      // API 호출 (임시 - 실제 API로 변경 필요)
      // const response = await postFormData(`/v1/dentist/orthodontic-diary/${id}/photos`, formData);
      
      // sessionStorage에 메타데이터만 저장
      const photoDataForStorage = Object.entries(photos).map(([type, photo]) => ({
        type,
        id: photo.id || `temp_${Date.now()}_${type}`,
        hasFile: !!photo.file || !!photo.url,
        fileName: photo.file?.name || type,
        size: photo.file?.size || 0,
        hasAiResult: photo.hasAiResult || false
      }));
      
      sessionStorage.setItem('orthodontic_diary_photos_meta', JSON.stringify({
        diaryId: id,
        photos: photoDataForStorage,
        updatedAt: new Date().toISOString()
      }));
      
      // 저장 성공
      setMsg({
        visible: true,
        title: '저장 완료',
        msg: '사진이 저장되었습니다.',
        isSuccess: true
      });
      setHasUnsavedChanges(false);
    } catch (error) {
      setMsg({
        visible: true,
        title: '저장 실패',
        msg: '사진 저장에 실패했습니다.'
      });
    }
  };
  
  // 일괄 업로드 핸들러
  const handleBulkUpload = (files) => {
    const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
      setMsg({
        visible: true,
        title: '업로드 실패',
        msg: '이미지 파일을 선택해주세요.'
      });
      return;
    }
    
    // FileReader로 모든 이미지 읽기
    const pendingList = [];
    let loadedCount = 0;
    
    imageFiles.forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        pendingList.push({
          id: `pending_${Date.now()}_${index}`,
          file,
          preview: e.target.result,
          assignedType: null
        });
        
        loadedCount++;
        if (loadedCount === imageFiles.length) {
          setPendingPhotos(pendingList);
          setShowBulkUpload(true);
        }
      };
      reader.readAsDataURL(file);
    });
  };
  
  // 사진 타입 할당
  const assignPhotoType = (photoId, type) => {
    setPendingPhotos(prev => 
      prev.map(photo => 
        photo.id === photoId 
          ? { ...photo, assignedType: type }
          : photo
      )
    );
  };
  
  // 일괄 업로드 적용
  const applyBulkUpload = () => {
    const newPhotos = { ...photos };
    
    pendingPhotos.forEach(photo => {
      if (photo.assignedType) {
        newPhotos[photo.assignedType] = {
          file: photo.file,
          preview: photo.preview,
          url: photo.preview,  // url도 추가
          hasAiResult: false
        };
      }
    });
    
    setPhotos(newPhotos);
    
    // Zustand store에 저장
    setDiaryImages(id, newPhotos);
    
    // sessionStorage에 메타데이터 저장
    const photoDataForStorage = Object.entries(newPhotos).map(([photoType, photo]) => ({
      type: photoType,
      id: photo.id || `temp_${Date.now()}_${photoType}`,
      hasFile: !!photo.file || !!photo.url,
      fileName: photo.file?.name || photoType,
      size: photo.file?.size || 0,
      hasAiResult: photo.hasAiResult || false
    }));
    
    sessionStorage.setItem('orthodontic_diary_photos_meta', JSON.stringify({
      diaryId: id,
      photos: photoDataForStorage,
      updatedAt: new Date().toISOString()
    }));
    
    setShowBulkUpload(false);
    setPendingPhotos([]);
    setHasUnsavedChanges(true);
  };

  // 권한 체크
  React.useEffect(() => {
    if (!selectHospitalIsLinked || loginInfo?.member_type !== "D") {
      setIsOpenPermission(false);
    } else {
      setIsOpenPermission(true);
    }
  }, [selectHospitalIsLinked, loginInfo?.member_type]);

  if (isDataLoading) {
    return <FullLoading />;
  }
  
  return (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={() => setMsg({visible: false})} />
      
      {/* 사진 뷰어 다이얼로그 */}
      {viewPhoto && (
        <Dialog
          title="사진 보기"
          onClose={() => setViewPhoto(null)}
          width="80%"
          height="80%"
        >
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            padding: '20px'
          }}>
            <img 
              src={viewPhoto.url || viewPhoto.preview} 
              alt="확대 이미지"
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain'
              }}
            />
          </div>
          <DialogActionsBar>
            <Button onClick={() => setViewPhoto(null)}>닫기</Button>
          </DialogActionsBar>
        </Dialog>
      )}
      
      {/* 일괄 업로드 모달 */}
      {showBulkUpload && (
        <Dialog
          title="사진 배치하기"
          onClose={() => {
            setShowBulkUpload(false);
            setPendingPhotos([]);
          }}
          width="95%"
          height="90%"
        >
          <div style={{ 
            padding: '15px',
            height: '100%',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{ marginBottom: '15px' }}>
              <p style={{ fontSize: '13px', color: '#6b7280', margin: 0 }}>
                업로드한 사진을 각 위치에 드래그하여 배치해주세요.
              </p>
            </div>
            
            {/* 대기중인 사진들 */}
            <div style={{ 
              display: 'flex', 
              gap: '8px', 
              flexWrap: 'wrap',
              marginBottom: '15px',
              padding: '15px',
              backgroundColor: '#f9fafb',
              borderRadius: '8px',
              minHeight: '80px',
              maxHeight: '100px',
              overflowY: 'auto'
            }}>
              {pendingPhotos.filter(p => !p.assignedType).map(photo => (
                <div
                  key={photo.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('photoId', photo.id)}
                  style={{
                    width: '70px',
                    height: '70px',
                    cursor: 'grab',
                    borderRadius: '6px',
                    overflow: 'hidden',
                    border: '2px solid #e5e7eb',
                    backgroundColor: '#ffffff',
                    flexShrink: 0
                  }}
                >
                  <img 
                    src={photo.preview} 
                    alt=""
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                </div>
              ))}
            </div>
            
            {/* 배치 영역 */}
            <div style={{ 
              flex: 1,
              overflowY: 'auto'
            }}>
              <div style={{ 
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '10px',
                padding: '5px'
              }}>
              {Object.entries(PHOTO_TYPES).map(([type, info]) => {
                const assignedPhoto = pendingPhotos.find(p => p.assignedType === type);
                return (
                  <div
                    key={type}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const photoId = e.dataTransfer.getData('photoId');
                      assignPhotoType(photoId, type);
                    }}
                    style={{
                      aspectRatio: '4/3',
                      border: '2px dashed #d1d5db',
                      borderRadius: '6px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: assignedPhoto ? '#ffffff' : '#f9fafb',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                  >
                    {assignedPhoto ? (
                      <>
                        <img 
                          src={assignedPhoto.preview}
                          alt=""
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover'
                          }}
                        />
                        <button
                          onClick={() => assignPhotoType(assignedPhoto.id, null)}
                          style={{
                            position: 'absolute',
                            top: '4px',
                            right: '4px',
                            backgroundColor: 'rgba(239, 68, 68, 0.9)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            padding: '2px 6px',
                            cursor: 'pointer',
                            fontSize: '11px'
                          }}
                        >
                          제거
                        </button>
                      </>
                    ) : (
                      <>
                        <div style={{
                          fontSize: '12px',
                          fontWeight: '500',
                          color: '#374151',
                          marginBottom: '2px',
                          textAlign: 'center'
                        }}>
                          {info.label}
                        </div>
                        <div style={{
                          fontSize: '10px',
                          color: '#9ca3af'
                        }}>
                          드래그
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
              </div>
            </div>
          </div>
          <DialogActionsBar>
            <Button onClick={() => {
              setShowBulkUpload(false);
              setPendingPhotos([]);
            }}>
              취소
            </Button>
            <Button 
              themeColor="primary"
              onClick={applyBulkUpload}
              disabled={pendingPhotos.filter(p => p.assignedType).length === 0}
            >
              적용
            </Button>
          </DialogActionsBar>
        </Dialog>
      )}
      
      <Card className="treatment-card" style={{ 
        margin: '15px', 
        padding: '10px', 
        display: 'flex', 
        flex: 1,
        backgroundColor: 'white',
        borderRadius: '16px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
      }}>
        {selectHospitalIsLinked && isOpenPermission && (
          <OrthodonticTopBar
            diaryData={{
              ...diaryData?.data,
              id,
              checkup_status: diaryData?.data?.checkup_status || 0
            }}
            step="upload"
            onSave={handleSave}
            hasUnsavedChanges={hasUnsavedChanges}
          />
        )}
        
        <CardBody style={{ padding: '24px' }}>    
          {selectHospitalIsLinked && isOpenPermission ? (
            <>
              {/* 안내 메시지 및 일괄 업로드 */}
              <Card style={{ marginBottom: '32px', backgroundColor: '#f0f9ff', border: '1px solid #bfdbfe' }}>
                <CardBody style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: '600', color: '#1e40af' }}>
                        사진 업로드
                      </h3>
                      <p style={{ margin: 0, fontSize: '14px', color: '#3730a3' }}>
                        각 위치에 맞춰 사진을 업로드 해주세요. 한번 일기로 저장된 사진은 수정이 안되니 주의해주세요.
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={(e) => handleBulkUpload(e.target.files)}
                        style={{ display: 'none' }}
                        id="bulk-upload-input"
                      />
                      <label htmlFor="bulk-upload-input">
                        <Button
                          onClick={() => document.getElementById('bulk-upload-input').click()}
                          themeColor="info"
                          fillMode="outline"
                          style={{
                            borderColor: '#3b82f6',
                            color: '#3b82f6'
                          }}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: '6px' }}>
                            <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                          </svg>
                          여러 장 업로드
                        </Button>
                      </label>
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDraggingBulk(true);
                        }}
                        onDragLeave={(e) => {
                          e.preventDefault();
                          setIsDraggingBulk(false);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDraggingBulk(false);
                          handleBulkUpload(e.dataTransfer.files);
                        }}
                        style={{
                          padding: '8px 16px',
                          border: `2px dashed ${isDraggingBulk ? '#3b82f6' : '#e5e7eb'}`,
                          borderRadius: '6px',
                          backgroundColor: isDraggingBulk ? '#eff6ff' : '#ffffff',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          display: 'flex',
                          alignItems: 'center',
                          fontSize: '14px',
                          color: isDraggingBulk ? '#3b82f6' : '#6b7280'
                        }}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: '6px' }}>
                          <path d="M7 10L12 15L17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        {isDraggingBulk ? '여기에 놓으세요' : '여기에 드래그'}
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>
          
          {/* 구강 내 사진 섹션 */}
          <div style={{ marginBottom: '40px' }}>
            <h3 style={{ 
              fontSize: '16px', 
              fontWeight: '600', 
              marginBottom: '20px',
              color: '#374151'
            }}>
              구강 내 사진
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: '16px',
              maxWidth: '1200px',
              margin: '0 auto'
            }}>
              {['upper_occlusal', 'lower_occlusal', 'frontal', 'left_buccal', 'right_buccal'].map(type => (
                <PhotoUploadCard
                  key={type}
                  type={type}
                  photo={photos[type]}
                  onUpload={handlePhotoUpload}
                  onDelete={handlePhotoDelete}
                  onView={setViewPhoto}
                />
              ))}
            </div>
          </div>
          
          {/* X-ray 사진 섹션 */}
          <div style={{ 
            padding: '24px', 
            backgroundColor: '#f0f9ff',
            borderRadius: '12px',
            marginBottom: '32px'
          }}>
            <h3 style={{ 
              fontSize: '16px', 
              fontWeight: '600', 
              marginBottom: '20px',
              color: '#374151'
            }}>
              X-ray 사진
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '16fr 9fr',
              gap: '20px',
              maxWidth: '800px',
              margin: '0 auto',
              alignItems: 'start'
            }}>
              <div>
                <p style={{ fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#374151' }}>Panoramic</p>
                <PhotoUploadCard
                  type="panoramic"
                  photo={photos['panoramic']}
                  onUpload={handlePhotoUpload}
                  onDelete={handlePhotoDelete}
                  onView={setViewPhoto}
                />
              </div>
              <div>
                <p style={{ fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#374151' }}>Cephalometric</p>
                <PhotoUploadCard
                  type="cephalometric"
                  photo={photos['cephalometric']}
                  onUpload={handlePhotoUpload}
                  onDelete={handlePhotoDelete}
                  onView={setViewPhoto}
                />
              </div>
            </div>
          </div>
          
            </>
          ) : (
            <div style={{ 
              width: "100%", 
              height: "100%", 
              display: "flex", 
              justifyContent: "center", 
              alignItems: "center",
              minHeight: '400px'
            }}>
              <h3>해당 화면을 볼 수 있는 권한이 없습니다.</h3>
            </div>
          )}
        </CardBody>
      </Card>
    </>
  );
};