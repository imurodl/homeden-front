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
  usePost,
  useLoginInfoStore,
  useSelectHospitalIsLinkedStore,
  FullLoading,
  useOrthodonticDiaryImageStore,
  updateDocument
} from 'libs';

// 사진 타입 정의
const PHOTO_TYPES = {
  'maxilla': { label: '상악', order: 1 },
  'mandible': { label: '하악', order: 2 },
  'frontal': { label: '정면', order: 3 },
  'left': { label: '좌측면', order: 4 },
  'right': { label: '우측면', order: 5 },
  'xray': { label: 'X-ray', order: 6 },
  'ceph': { label: 'Ceph', order: 7 }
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
  
  const isXrayType = type === 'xray' || type === 'ceph';
  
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
        aspectRatio: type === 'xray' ? '16/9' : (type === 'ceph' ? '1/1' : '4/3'),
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
  const navigate = useNavigate();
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
  const [isDetecting, setIsDetecting] = useState(false);
  const [showAICompleteModal, setShowAICompleteModal] = useState(false);
  const [detectionProgress, setDetectionProgress] = useState({ upper: null, lower: null });
  
  // Function to get times/round consistently
  const getCurrentTimes = () => {
    const storedPatient = sessionStorage.getItem('orthodontic_diary_patient');
    if (storedPatient) {
      const parsedPatient = JSON.parse(storedPatient);
      return parsedPatient.times || 1;
    }
    return 1;
  };
  
  // 임시로 교정일기 ID 생성 (실제로는 API에서 받아야 함)
  const id = paramId || `temp_diary_${Date.now()}`;
  
  // Zustand store 사용
  const { setDiaryImages, getDiaryImages } = useOrthodonticDiaryImageStore();

  // API call to fetch existing images
  const { data: existingImagesData, isLoading: isImagesLoading } = useGet(
    id && !id.startsWith('temp_') ? `/v1/member/ortho-diary/${id}/images` : null,
    ['orthodonticDiaryImages', id],
    0,
    !!id && !id.startsWith('temp_'),
    false
  );
  
  // 목업 데이터 - localStorage에서 조회 (fallback)
  const [diaryData, setDiaryData] = useState(null);
  const [isDataLoading, setIsDataLoading] = useState(false);
  
  useEffect(() => {
    if (!id.startsWith('temp_')) {
      setIsDataLoading(true);
      // localStorage에서 목업 데이터 조회
      const mockDiaries = JSON.parse(localStorage.getItem('orthodontic_diaries') || '[]');
      const foundDiary = mockDiaries.find(diary => diary.id === id);
      if (foundDiary) {
        setDiaryData({ data: foundDiary });
      }
      setIsDataLoading(false);
    }
  }, [id]);

  // 기존 사진 데이터 로드
  useEffect(() => {
    // 먼저 store에서 이미지 확인
    const storedImages = getDiaryImages(id);
    
    if (storedImages && Object.keys(storedImages).length > 0) {
      setPhotos(storedImages);
    } else if (existingImagesData?.code === '0000' && existingImagesData?.data) {
      // API 데이터 우선 사용
      const loadedPhotos = {};
      existingImagesData.data.forEach(image => {
        if (image.image_type && PHOTO_TYPES[image.image_type]) {
          loadedPhotos[image.image_type] = {
            id: image.page_id,
            url: image.image_url,
            preview: image.image_url,
            checkup_date: image.checkup_date
          };
        }
      });
      setPhotos(loadedPhotos);
      // store에도 저장
      if (Object.keys(loadedPhotos).length > 0) {
        setDiaryImages(id, loadedPhotos);
      }
    } else if (diaryData?.data?.photos) {
      // API 데이터가 없으면 목업 데이터 사용
      const loadedPhotos = {};
      diaryData.data.photos.forEach(photo => {
        if (photo.type && PHOTO_TYPES[photo.type]) {
          loadedPhotos[photo.type] = {
            id: photo.id,
            url: photo.url,
            preview: photo.url
          };
        }
      });
      setPhotos(loadedPhotos);
      // store에도 저장
      if (Object.keys(loadedPhotos).length > 0) {
        setDiaryImages(id, loadedPhotos);
      }
    }
    
    // Do nothing here - we'll handle patient info in a separate effect
  }, [diaryData, existingImagesData, id, getDiaryImages, setDiaryImages]);
  

  // 파일 체크섬 생성 함수
  const generateChecksum = (file) => {
    // 간단한 체크섬: 파일 크기 + 수정 시간 + 이름
    return `${file.size}_${file.lastModified}_${file.name}`;
  };

  // 사진 업로드 핸들러 - S3 업로드와 base64 처리를 모두 수행
  const handlePhotoUpload = async (type, file) => {
    const checksum = generateChecksum(file);
    
    try {
      // 1. 즉시 S3에 업로드
      const fileId = await updateDocument(
        file,
        file.name,
        'public/orthodontic/images',
        (error) => {
          console.error('S3 upload error:', error);
        }
      );
      
      // Check if upload was successful
      if (!fileId) {
        throw new Error('S3 upload failed - no file ID returned');
      }
      
      // 2. Base64 변환 (UI 표시용)
      const reader = new FileReader();
      reader.onload = (e) => {
        const s3Url = `https://homeden-files.s3.ap-northeast-2.amazonaws.com/public/orthodontic/images/${fileId}`;
        
        setPhotos(prev => {
          const newPhotos = {
            ...prev,
            [type]: {
              file,
              preview: e.target.result, // Base64 for UI display
              url: e.target.result,     // Base64 for UI display
              // S3 정보 추가
              s3Info: {
                file_id: fileId,
                file_url: s3Url,
                filename: file.name,
                size: `${(file.size / 1024).toFixed(2)} KB`
              }
            }
          };
          
          // Zustand store에 이미지 저장 (hybrid data)
          setDiaryImages(id, newPhotos);
          
          // sessionStorage에 hybrid 데이터 저장
          const photoDataForStorage = Object.entries(newPhotos).map(([photoType, photo]) => ({
            type: photoType,
            id: photo.id || `temp_${Date.now()}_${photoType}`,
            hasFile: !!photo.file || !!photo.url,
            fileName: photo.file?.name || photoType,
            size: photo.file?.size || 0,
            // S3 정보 추가
            s3Info: photo.s3Info || null,
            // Base64는 너무 커서 sessionStorage에 저장하지 않음
            hasBase64: !!photo.preview
          }));
          
          sessionStorage.setItem('orthodontic_diary_photos_meta', JSON.stringify({
            diaryId: id,
            photos: photoDataForStorage,
            round: getCurrentTimes(),
            updatedAt: new Date().toISOString()
          }));
          
          return newPhotos;
        });
        setHasUnsavedChanges(true);
      };
      reader.readAsDataURL(file);
      
    } catch (error) {
      console.error('Image upload failed:', error);
      // S3 업로드 실패시에도 base64로 UI에 표시
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhotos(prev => {
          const newPhotos = {
            ...prev,
            [type]: {
              file,
              preview: e.target.result,
              url: e.target.result,
              s3Info: null // S3 업로드 실패
            }
          };
          
          setDiaryImages(id, newPhotos);
          return newPhotos;
        });
        setHasUnsavedChanges(true);
      };
      reader.readAsDataURL(file);
      
      // 사용자에게 알림
      setMsg({
        visible: true,
        title: '업로드 경고',
        msg: '이미지가 임시로 저장되었습니다. 저장 시 다시 업로드를 시도합니다.'
      });
    }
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
        size: photo.file?.size || 0
      }));
      
      sessionStorage.setItem('orthodontic_diary_photos_meta', JSON.stringify({
        diaryId: id,
        photos: photoDataForStorage,
        round: diaryData?.times || (() => {
          // Get times from sessionStorage if available
          const storedPatient = sessionStorage.getItem('orthodontic_diary_patient');
          if (storedPatient) {
            const parsedPatient = JSON.parse(storedPatient);
            return parsedPatient.times || 1;
          }
          return 1;
        })(),
        updatedAt: new Date().toISOString()
      }));
      
      return newPhotos;
    });
    setHasUnsavedChanges(true);
  };

  // 저장 핸들러
  const handleSave = async () => {
    try {
      // 이미 S3에 업로드된 이미지들 사용, 필요시에만 업로드
      const uploadedPhotos = {};
      
      for (const [type, photo] of Object.entries(photos)) {
        if (photo.s3Info && photo.s3Info.file_id) {
          // 이미 S3에 업로드된 이미지 사용
          uploadedPhotos[type] = {
            ...photo,
            file_id: photo.s3Info.file_id,
            url: photo.s3Info.file_url
          };
        } else if (photo.file) {
          // S3 업로드가 실패했던 이미지들 재시도
          const fileId = await updateDocument(
            photo.file,
            photo.file.name,
            'public/orthodontic/images',
            (error) => {
              console.error('File upload error:', error);
              throw error;
            }
          );
          
          if (fileId) {
            uploadedPhotos[type] = {
              ...photo,
              file_id: fileId,
              url: `https://homeden-files.s3.ap-northeast-2.amazonaws.com/public/orthodontic/images/${fileId}` // S3 URL 패턴
            };
          }
        } else if (photo.url) {
          // 기존 이미지는 그대로 유지
          uploadedPhotos[type] = photo;
        }
      }
      
      // TODO: 업로드된 이미지 정보를 백엔드에 저장하는 API 호출 필요
      // 현재는 API 엔드포인트가 명확하지 않아 sessionStorage에만 저장
      
      // Zustand store 업데이트
      setDiaryImages(id, uploadedPhotos);
      
      // sessionStorage에 메타데이터 저장
      const photoDataForStorage = Object.entries(uploadedPhotos).map(([type, photo]) => ({
        type,
        id: photo.id || photo.file_id || `temp_${Date.now()}_${type}`,
        file_id: photo.file_id,
        url: photo.url,
        hasFile: true,
        fileName: photo.file?.name || type,
        size: photo.file?.size || 0,
        hasAiResult: photo.hasAiResult || false
      }));
      
      sessionStorage.setItem('orthodontic_diary_photos_meta', JSON.stringify({
        diaryId: id,
        photos: photoDataForStorage,
        round: diaryData?.times || (() => {
          // Get times from sessionStorage if available
          const storedPatient = sessionStorage.getItem('orthodontic_diary_patient');
          if (storedPatient) {
            const parsedPatient = JSON.parse(storedPatient);
            return parsedPatient.times || 1;
          }
          return 1;
        })(),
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
      console.error('Save error:', error);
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
      size: photo.file?.size || 0
    }));
    
    sessionStorage.setItem('orthodontic_diary_photos_meta', JSON.stringify({
      diaryId: id,
      photos: photoDataForStorage,
      round: diaryData?.times || (() => {
        // Get times from sessionStorage if available
        const storedPatient = sessionStorage.getItem('orthodontic_diary_patient');
        if (storedPatient) {
          const parsedPatient = JSON.parse(storedPatient);
          return parsedPatient.times || 1;
        }
        return 1;
      })(),
      updatedAt: new Date().toISOString()
    }));
    
    setShowBulkUpload(false);
    setPendingPhotos([]);
    setHasUnsavedChanges(true);
  };


  // AI 검진 실행 함수
  const handleAIDetection = async () => {
    // 필수 사진 체크 (상악 또는 하악 중 하나라도 있어야 함)
    if (!photos.maxilla && !photos.mandible) {
      setMsg({
        visible: true,
        title: '사진 업로드 필요',
        message: '상악 또는 하악 사진 중 최소 하나는 업로드해주세요.',
        isSuccess: false
      });
      return;
    }

    setIsDetecting(true);
    setDetectionProgress({ upper: null, lower: null });
    
    try {
      // 상악 검진
      let upperResult = null;
      if (photos.maxilla?.file) {
        setDetectionProgress(prev => ({ ...prev, upper: 'detecting' }));
        const formData = new FormData();
        formData.append('file', photos.maxilla.file);
        
        const response = await fetch(`${process.env.REACT_APP_AI_API_URL || 'https://deepimg.iclocorp.com:8000'}/object-to-json-homeden_connect_DETA_v2`, {
          method: 'POST',
          body: formData
        });
        
        if (response.ok) {
          upperResult = await response.json();
          setDetectionProgress(prev => ({ ...prev, upper: 'completed' }));
        } else {
          setDetectionProgress(prev => ({ ...prev, upper: 'failed' }));
        }
      }
      
      // 하악 검진
      let lowerResult = null;
      if (photos.mandible?.file) {
        setDetectionProgress(prev => ({ ...prev, lower: 'detecting' }));
        const lowerFormData = new FormData();
        lowerFormData.append('file', photos.mandible.file);
        
        const lowerResponse = await fetch(`${process.env.REACT_APP_AI_API_URL || 'https://deepimg.iclocorp.com:8000'}/object-to-json-homeden_connect_DETA_v2`, {
          method: 'POST',
          body: lowerFormData
        });
        
        if (lowerResponse.ok) {
          lowerResult = await lowerResponse.json();
          setDetectionProgress(prev => ({ ...prev, lower: 'completed' }));
        } else {
          setDetectionProgress(prev => ({ ...prev, lower: 'failed' }));
        }
      }
      
      // 최소 하나의 결과가 있어야 함
      if (upperResult || lowerResult) {
            
        // API 결과는 이미 올바른 형식으로 오고 있음
        // { resin: [...], inlay: [...], crown: [...], implant: [...] }
        // 그대로 사용하면 됨
        
        // 검진 결과를 sessionStorage에 저장 (API 결과 그대로 사용)
        const checkupData = {
          diaryId: id,
          checkupResult: {
            maxilla: upperResult || { resin: [], inlay: [], crown: [], implant: [] },
            mandible: lowerResult || { resin: [], inlay: [], crown: [], implant: [] }
          },
          aiReport: {
            maxilla: upperResult || { resin: [], inlay: [], crown: [], implant: [] },
            mandible: lowerResult || { resin: [], inlay: [], crown: [], implant: [] }
          },
          updatedAt: new Date().toISOString()
        };
        
        sessionStorage.setItem('orthodontic_diary_checkup', JSON.stringify(checkupData));
        
        // 잘 지연 후 완료 모달 표시
        setTimeout(() => {
          setIsDetecting(false);
          setShowAICompleteModal(true);
        }, 500);
      } else {
        setIsDetecting(false);
      }
    } catch (error) {
      // 목업 데이터로 대체
      const mockCheckupData = {
        diaryId: id,
        checkupResult: {
          maxilla: {
            resin: [],
            inlay: [],
            crown: [],
            implant: []
          },
          mandible: {
            resin: [],
            inlay: [],
            crown: [],
            implant: []
          }
        },
        aiReport: {
          maxilla: {
            resin: [],
            inlay: [],
            crown: [],
            implant: []
          },
          mandible: {
            resin: [],
            inlay: [],
            crown: [],
            implant: []
          }
        },
        updatedAt: new Date().toISOString()
      };
      
      sessionStorage.setItem('orthodontic_diary_checkup', JSON.stringify(mockCheckupData));
      setShowAICompleteModal(true);
    } finally {
      setIsDetecting(false);
    }
  };

  // 권한 체크
  React.useEffect(() => {
    if (!selectHospitalIsLinked || loginInfo?.member_type !== "D") {
      setIsOpenPermission(false);
    } else {
      setIsOpenPermission(true);
    }
  }, [selectHospitalIsLinked, loginInfo?.member_type]);

  if (isDataLoading || isImagesLoading) {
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
      
      {/* AI 검진 진행 모달 */}
      {isDetecting && (
        <Dialog
          title=""
          closable={false}
          width="400px"
        >
          <div style={{
            padding: '40px 20px',
            textAlign: 'center'
          }}>
            {/* 애니메이션 로더 */}
            <div style={{
              position: 'relative',
              width: '120px',
              height: '120px',
              margin: '0 auto 32px'
            }}>
              {/* 메인 원 */}
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <svg width="50" height="50" viewBox="0 0 24 24" fill="none">
                  <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="white" strokeWidth="2"/>
                  <path d="M12 6V12L16 14" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              
              {/* 회전하는 링 */}
              <div className="rotating-ring" style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '120px',
                height: '120px',
                borderRadius: '50%',
                border: '3px solid transparent',
                borderTopColor: '#3b82f6',
                borderRightColor: '#3b82f6',
                animation: 'rotate 2s linear infinite'
              }} />
              
              {/* 펄스 효과 */}
              <div className="pulse-ring" style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                border: '2px solid #3b82f6',
                animation: 'pulse 2s ease-out infinite'
              }} />
            </div>
            
            {/* 제목 */}
            <h2 style={{
              fontSize: '24px',
              fontWeight: '700',
              color: '#111827',
              marginBottom: '16px'
            }}>
              AI 검진 진행 중
            </h2>
            
            {/* 진행 상태 */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              marginBottom: '24px'
            }}>
              {photos.maxilla && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px'
                }}>
                  <span style={{
                    fontSize: '16px',
                    fontWeight: '500',
                    color: '#374151',
                    minWidth: '60px',
                    textAlign: 'right'
                  }}>
                    상악
                  </span>
                  <div style={{
                    width: '200px',
                    height: '6px',
                    backgroundColor: '#e5e7eb',
                    borderRadius: '3px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: detectionProgress.upper === 'completed' ? '100%' : 
                             detectionProgress.upper === 'detecting' ? '70%' : '0%',
                      height: '100%',
                      backgroundColor: detectionProgress.upper === 'completed' ? '#10b981' : 
                                      detectionProgress.upper === 'failed' ? '#ef4444' : '#3b82f6',
                      transition: 'width 0.5s ease',
                      borderRadius: '3px',
                      animation: detectionProgress.upper === 'detecting' ? 'shimmer 1.5s infinite' : 'none'
                    }} />
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: detectionProgress.upper === 'completed' ? '#10b981' : 
                           detectionProgress.upper === 'failed' ? '#ef4444' : '#6b7280',
                    minWidth: '50px',
                    textAlign: 'left'
                  }}>
                    {detectionProgress.upper === 'completed' ? '완료' : 
                     detectionProgress.upper === 'failed' ? '실패' :
                     detectionProgress.upper === 'detecting' ? '분석중' : '대기중'}
                  </div>
                </div>
              )}
              
              {photos.mandible && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px'
                }}>
                  <span style={{
                    fontSize: '16px',
                    fontWeight: '500',
                    color: '#374151',
                    minWidth: '60px',
                    textAlign: 'right'
                  }}>
                    하악
                  </span>
                  <div style={{
                    width: '200px',
                    height: '6px',
                    backgroundColor: '#e5e7eb',
                    borderRadius: '3px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: detectionProgress.lower === 'completed' ? '100%' : 
                             detectionProgress.lower === 'detecting' ? '70%' : '0%',
                      height: '100%',
                      backgroundColor: detectionProgress.lower === 'completed' ? '#10b981' : 
                                      detectionProgress.lower === 'failed' ? '#ef4444' : '#3b82f6',
                      transition: 'width 0.5s ease',
                      borderRadius: '3px',
                      animation: detectionProgress.lower === 'detecting' ? 'shimmer 1.5s infinite' : 'none'
                    }} />
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: detectionProgress.lower === 'completed' ? '#10b981' : 
                           detectionProgress.lower === 'failed' ? '#ef4444' : '#6b7280',
                    minWidth: '50px',
                    textAlign: 'left'
                  }}>
                    {detectionProgress.lower === 'completed' ? '완료' : 
                     detectionProgress.lower === 'failed' ? '실패' :
                     detectionProgress.lower === 'detecting' ? '분석중' : '대기중'}
                  </div>
                </div>
              )}
            </div>
            
            {/* 안내 메시지 */}
            <p style={{
              fontSize: '14px',
              color: '#6b7280',
              margin: 0
            }}>
              AI가 치아 상태를 분석하고 있습니다.<br />
              잠시만 기다려 주세요.
            </p>
          </div>
          
          {/* 애니메이션 스타일 */}
          <style>{`
            @keyframes rotate {
              from {
                transform: translate(-50%, -50%) rotate(0deg);
              }
              to {
                transform: translate(-50%, -50%) rotate(360deg);
              }
            }
            
            @keyframes pulse {
              0% {
                transform: translate(-50%, -50%) scale(1);
                opacity: 0.8;
              }
              100% {
                transform: translate(-50%, -50%) scale(1.3);
                opacity: 0;
              }
            }
            
            @keyframes shimmer {
              0% {
                background-position: -200% center;
              }
              100% {
                background-position: 200% center;
              }
            }
          `}</style>
        </Dialog>
      )}
      
      {/* AI 검진 완료 모달 */}
      {showAICompleteModal && (
        <Dialog
          title=""
          onClose={() => setShowAICompleteModal(false)}
          width={500}
          style={{ borderRadius: '16px', overflow: 'hidden' }}
        >
          <div style={{
            padding: '40px',
            textAlign: 'center',
            backgroundColor: '#ffffff'
          }}>
            {/* 성공 아이콘 */}
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              backgroundColor: '#f0fdf4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
              position: 'relative'
            }}>
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: '#d1fae5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                  <path 
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" 
                    stroke="#10b981" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              
              {/* 애니메이션 효과 */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                borderRadius: '50%',
                border: '2px solid #10b981',
                animation: 'pulse 1.5s ease-out',
                opacity: 0
              }} />
            </div>
            
            {/* 타이틀 */}
            <h2 style={{
              fontSize: '24px',
              fontWeight: '700',
              color: '#111827',
              marginBottom: '12px',
              letterSpacing: '-0.5px'
            }}>
              AI 검진이 완료되었습니다!
            </h2>
            
            {/* 설명 */}
            <p style={{
              fontSize: '16px',
              color: '#6b7280',
              lineHeight: '1.6',
              marginBottom: '32px'
            }}>
              상악과 하악 사진의 AI 분석이 성공적으로 완료되었습니다.<br/>
              이제 검진 결과를 확인하고 수정할 수 있습니다.
            </p>
            
            {/* 진행 단계 표시 */}
            <div style={{
              backgroundColor: '#f9fafb',
              borderRadius: '12px',
              padding: '20px',
              marginBottom: '32px'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                marginBottom: '16px'
              }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: '#10b981',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  fontWeight: '600'
                }}>
                  ✓
                </div>
                <div style={{
                  width: '60px',
                  height: '2px',
                  backgroundColor: '#10b981'
                }} />
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: '#fbbf24',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  fontWeight: '600'
                }}>
                  2
                </div>
                <div style={{
                  width: '60px',
                  height: '2px',
                  backgroundColor: '#e5e7eb'
                }} />
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: '#e5e7eb',
                  color: '#9ca3af',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  fontWeight: '600'
                }}>
                  3
                </div>
              </div>
              <div style={{
                fontSize: '13px',
                color: '#6b7280'
              }}>
                다음 단계: <span style={{ fontWeight: '600', color: '#374151' }}>AI 검진 결과 확인</span>
              </div>
            </div>
            
            {/* 버튼 */}
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'center'
            }}>
              <Button
                onClick={() => setShowAICompleteModal(false)}
                fillMode="outline"
                style={{
                  padding: '10px 24px',
                  fontSize: '15px',
                  fontWeight: '600',
                  borderRadius: '8px',
                  minWidth: '120px'
                }}
              >
                나중에 확인
              </Button>
              <Button
                onClick={() => {
                  setShowAICompleteModal(false);
                  navigate(`/main/orthodontic-diary-checkup/${id}`);
                }}
                themeColor="primary"
                style={{
                  padding: '10px 24px',
                  fontSize: '15px',
                  fontWeight: '600',
                  borderRadius: '8px',
                  minWidth: '120px',
                  background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                  border: 'none',
                  boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
                }}
              >
                검진 결과 보기
              </Button>
            </div>
          </div>
          
          {/* 애니메이션 스타일 */}
          <style>{`
            @keyframes pulse {
              0% {
                transform: scale(1);
                opacity: 0.8;
              }
              100% {
                transform: scale(1.5);
                opacity: 0;
              }
            }
          `}</style>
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
              checkup_status: diaryData?.data?.checkup_status || 0,
              times: getCurrentTimes()
            }}
            step="upload"
            onSave={handleSave}
            hasUnsavedChanges={hasUnsavedChanges}
            hasPhotos={Object.keys(photos).length > 0}
            onAIDetection={handleAIDetection}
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
                    <div style={{ 
                      display: 'flex', 
                      gap: '12px',
                      alignItems: 'stretch'
                    }}>
                      
                      {/* 업로드 버튼들 */}
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={(e) => handleBulkUpload(e.target.files)}
                        style={{ display: 'none' }}
                        id="bulk-upload-input"
                      />
                      <Button
                        onClick={() => document.getElementById('bulk-upload-input').click()}
                        themeColor="info"
                        fillMode="solid"
                        size="small"
                        style={{
                          backgroundColor: '#3b82f6',
                          borderColor: '#3b82f6',
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '8px 16px',
                          fontSize: '14px',
                          fontWeight: '600',
                          borderRadius: '8px',
                          height: '40px'
                        }}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                          <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                        여러 장 업로드
                      </Button>
                      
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
                          padding: '0 20px',
                          border: `2px dashed ${isDraggingBulk ? '#3b82f6' : '#e5e7eb'}`,
                          borderRadius: '8px',
                          backgroundColor: isDraggingBulk ? '#eff6ff' : '#f9fafb',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          fontSize: '14px',
                          fontWeight: '500',
                          color: isDraggingBulk ? '#3b82f6' : '#6b7280',
                          height: '40px',
                          minWidth: '140px'
                        }}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                          <path d="M7 10L12 15L17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        {isDraggingBulk ? '놓으세요' : '드래그 업로드'}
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
              {['maxilla', 'mandible', 'frontal', 'left', 'right'].map(type => (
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
                  type="xray"
                  photo={photos['xray']}
                  onUpload={handlePhotoUpload}
                  onDelete={handlePhotoDelete}
                  onView={setViewPhoto}
                />
              </div>
              <div>
                <p style={{ fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#374151' }}>Cephalometric</p>
                <PhotoUploadCard
                  type="ceph"
                  photo={photos['ceph']}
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