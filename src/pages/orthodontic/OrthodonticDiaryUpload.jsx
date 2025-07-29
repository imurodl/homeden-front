/**
 * OrthodonticDiaryUpload
 *-------------------------------------------------------------------------------------------
 * 교정일기 사진 업로드 페이지
 * 앱에서 업로드한 사진 표시 및 웹에서 추가 업로드/수정/삭제 기능
 *-------------------------------------------------------------------------------------------
 */
import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardBody} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { Dialog, DialogActionsBar } from '@progress/kendo-react-dialogs';
import { EyeIcon, TrashIcon } from 'components/icons/Icons';
import { MessageDialog } from 'components/common/MessageDialog';
import { OrthodonticTopBar } from 'components/orthodontic/OrthodonticTopBar';
import { BulkUploadModal } from 'components/orthodontic/BulkUploadModal';
import { AIDetectionModal } from 'components/orthodontic/AIDetectionModal';
import { AICompleteModal } from 'components/orthodontic/AICompleteModal';
import { 
  useGet,
  useLoginInfoStore,
  useSelectHospitalIsLinkedStore,
  FullLoading,
  useOrthodonticDiaryImageStore,
  resizeFile,
  clearOrthodonticDiaryMemory
} from 'libs';
import './OrthodonticDiaryUpload-modern.scss';

const MAX_BULK_UPLOAD = 20;

// 확장된 사진 카테고리
const PHOTO_CATEGORIES = {
  intraoral: {
    label: '구강내사진',
    icon: '🦷',
    types: {
      'maxilla': { label: '상악', order: 1 },
      'mandible': { label: '하악', order: 2 },
      'frontal': { label: '정면', order: 3 },
      'left': { label: '좌측면', order: 4 },
      'right': { label: '우측면', order: 5 },
      'overjet': { label: 'Overjet', order: 6 },
      'overbite': { label: 'Overbite', order: 7 }
    }
  },
  extraoral: {
    label: '구외사진',
    icon: '👤',
    types: {
      'face-frontal': { label: '정면', order: 1 },
      'smile': { label: '스마일', order: 2 },
      'degree45': { label: '45도', order: 3 },
      'profile': { label: '측면', order: 4 }
    }
  },
  xray: {
    label: 'X-ray',
    icon: '🩻',
    types: {
      'panoramic': { label: 'Panoramic', order: 1 },
      'ceph-lateral': { label: 'Cephalometric 측면', order: 2 },
      'ceph-frontal': { label: 'Cephalometric 정면', order: 3 },
      'other-xray-1': { label: '기타 1', order: 4 },
      'other-xray-2': { label: '기타 2', order: 5 },
      'other-xray-3': { label: '기타 3', order: 6 },
      'other-xray-4': { label: '기타 4', order: 7 }
    }
  }
};

// 모든 사진 타입을 플랫하게 매핑
const PHOTO_TYPES = Object.entries(PHOTO_CATEGORIES).reduce((acc, [category, data]) => {
  Object.entries(data.types).forEach(([type, info]) => {
    acc[type] = { ...info, category };
  });
  return acc;
}, {});

// 추가 사진을 위한 카운터
let additionalPhotoCounter = 0;

// AI 분류 결과를 우리 타입으로 매핑
const AI_FLAG_TO_TYPE_MAP = {
  // extraoral
  "photo_front": "face-frontal",
  "photo_smile": "smile",
  "photo_45": "degree45",
  "photo_lateral": "profile",
  // xray
  "panorama": "panoramic",
  "ceph_frontal": "ceph-frontal",
  "ceph_lateral": "ceph-lateral",
  "hand": "other-xray-1",
  "periapical": "other-xray-2",
  // intraoral
  "maxilla": "maxilla",
  "mandible": "mandible",
  "frontal": "frontal",
  "left": "left",
  "right": "right",
  "overjet": "overjet",
  "overbite": "overbite",
  "left": "left",
  "right": "right",
  "overbite": "overbite",
  "overjet": "overjet"
};

// 사진 업로드 카드 컴포넌트
const PhotoUploadCard = ({ type, photo, onUpload, onDelete, onView, label }) => {
  const fileInputRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const isXrayType = type?.includes('xray') || type?.includes('ceph') || type?.includes('panoramic') || type?.includes('other-xray');
  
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
    
  return (
    <div 
      className="photo-upload-card"
      data-has-photo={!!photo}
      data-hovered={isHovered}
      data-dragging={isDragging}
      data-type={type}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleCardClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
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
            alt={label || PHOTO_TYPES[type]?.label || type}
            className={isXrayType ? 'xray-image' : ''}
          />
          {isHovered && (
            <div className="hover-overlay">
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  onView(photo);
                }}
                themeColor="info"
                size="small"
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
              >
                <TrashIcon size={14} style={{ marginRight: '4px' }} /> 삭제
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="upload-placeholder">
          <div className="upload-icon-wrapper">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke={isDragging ? "#1d4ed8" : "#9ca3af"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M7 10L12 15L17 10" stroke={isDragging ? "#1d4ed8" : "#9ca3af"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 15V3" stroke={isDragging ? "#1d4ed8" : "#9ca3af"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <p className="upload-text">
            {isDragging ? '여기에 놓으세요' : '이미지 첨부'}
          </p>
          <p className="upload-hint">
            {isDragging ? '이미지를 놓아주세요' : (
              <>
                <span className="type-label">{label || PHOTO_TYPES[type]?.label || type}</span>
                <br />
                클릭 또는 드래그
              </>
            )}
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
  const [images, setImages] = useState({});
  const [viewPhoto, setViewPhoto] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isOpenPermission, setIsOpenPermission] = useState(true);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [pendingPhotos, setPendingPhotos] = useState([]);
  const [isDraggingBulk, setIsDraggingBulk] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [showAICompleteModal, setShowAICompleteModal] = useState(false);
  const [detectionProgress, setDetectionProgress] = useState({ upper: null, lower: null });
  const [dragOverType, setDragOverType] = useState(null);
  const [additionalPhotos, setAdditionalPhotos] = useState([]);
  const [isClassifying, setIsClassifying] = useState(false);
  
  // 페이지 진입 시 스크롤을 최상단으로 이동
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // 다른 교정일기 관련 페이지로 이동하는 경우는 제외
      const currentPath = window.location.pathname;
      const isOrthodonticPage = currentPath.includes('/orthodontic-diary');
      
      if (!isOrthodonticPage) {
        clearOrthodonticDiaryMemory(paramId);
      }
    };
  }, [paramId]);
  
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
      setImages(storedImages);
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
      setImages(loadedPhotos);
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
      setImages(loadedPhotos);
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

  // 사진 업로드 핸들러 - 리사이징과 base64 처리만 수행 (S3 업로드는 Summary에서)
  const handlePhotoUpload = async (type, file) => {
    const checksum = generateChecksum(file);
    
    try {
      // 1. 이미지 리사이징
      let fileToUpload = file;
      try {
        const resizedFile = await resizeFile(
          file,
          1500,    // width
          1500,    // height
          'PNG',   // imageType
          100,     // imageQuality
          0,       // rotation
          'file'   // outputType - file 타입 유지
        );
        fileToUpload = resizedFile;
      } catch (resizeError) {
        console.warn('Image resize failed, using original:', resizeError);
        // 리사이징 실패 시 원본 파일 사용
        fileToUpload = file;
      }
      
      // 2. Base64 변환 (UI 표시용)
      const reader = new FileReader();
      reader.onload = (e) => {
        const newImage = {
          file: fileToUpload,  // 리사이즈된 파일 저장
          originalFile: file,  // 원본 파일 정보 보관
          preview: e.target.result, // Base64 for UI display
          url: e.target.result,     // Base64 for UI display
          filename: file.name,
          size: fileToUpload.size,
          type: type,
          timestamp: new Date().toISOString()
        };
        
        setImages(prev => {
          const newImages = {
            ...prev,
            [type]: newImage
          };
          
          // Zustand store에 전체 이미지 데이터 저장
          setDiaryImages(id, newImages);
          
          // sessionStorage 크기 제한을 고려한 저장
          try {
            // 먼저 간단한 메타데이터만 저장 시도
            const metaDataOnly = {
              diaryId: id,
              images: Object.entries(newImages).map(([photoType, photo]) => ({
                type: photoType,
                filename: photo.filename || photoType,
                size: photo.size || 0,
                hasFile: true,
                timestamp: photo.timestamp
              })),
              round: getCurrentTimes(),
              updatedAt: new Date().toISOString()
            };
            
            sessionStorage.setItem('orthodontic_diary_images_meta', JSON.stringify(metaDataOnly));
            
            // 작은 썸네일 이미지 저장 시도 (선택적)
            try {
              const thumbnailData = {
                diaryId: id,
                thumbnails: Object.entries(newImages).reduce((acc, [photoType, photo]) => {
                  // 썸네일 크기로 리사이즈된 base64 저장 (매우 작은 크기)
                  acc[photoType] = photo.preview ? photo.preview.substring(0, 5000) + '...' : null;
                  return acc;
                }, {})
              };
              sessionStorage.setItem('orthodontic_diary_thumbnails', JSON.stringify(thumbnailData));
            } catch (e) {
              console.warn('Thumbnail storage failed:', e);
            }
          } catch (storageError) {
            console.error('SessionStorage error:', storageError);
            // 저장 실패해도 계속 진행
          }
          
          return newImages;
        });
        setHasUnsavedChanges(true);
      };
      reader.readAsDataURL(fileToUpload);
      
    } catch (error) {
      console.error('Image processing failed:', error);
      setMsg({
        visible: true,
        title: '처리 실패',
        msg: '이미지 처리에 실패했습니다. 다시 시도해주세요.'
      });
    }
  };
  
  // 사진 삭제 핸들러
  const handlePhotoDelete = (type) => {
    // 추가 사진인 경우
    if (type.startsWith('additional-')) {
      setAdditionalPhotos(prev => prev.filter(p => p.id !== type));
    } else {
      setImages(prev => {
        const newImages = { ...prev };
        delete newImages[type];
        
        // Zustand store에 이미지 업데이트
        setDiaryImages(id, newImages);
        
        // sessionStorage에 메타데이터 업데이트
        try {
          const metaDataOnly = {
            diaryId: id,
            images: Object.entries(newImages).map(([photoType, photo]) => ({
              type: photoType,
              filename: photo.filename || photoType,
              size: photo.size || 0,
              hasFile: true,
              timestamp: photo.timestamp
            })),
            round: getCurrentTimes(),
            updatedAt: new Date().toISOString()
          };
          
          sessionStorage.setItem('orthodontic_diary_images_meta', JSON.stringify(metaDataOnly));
        } catch (storageError) {
          console.warn('SessionStorage update failed:', storageError);
        }
        
        return newImages;
      });
    }
    setHasUnsavedChanges(true);
  };

  // 추가 사진 업로드 핸들러
  const handleAdditionalPhotoUpload = async (file) => {
    const id = `additional-${Date.now()}-${additionalPhotoCounter++}`;
    
    try {
      // 이미지 리사이징
      let fileToUpload = file;
      try {
        const resizedFile = await resizeFile(
          file,
          1500,    // width
          1500,    // height
          'PNG',   // imageType
          100,     // imageQuality
          0,       // rotation
          'file'   // outputType
        );
        fileToUpload = resizedFile;
      } catch (resizeError) {
        console.warn('Image resize failed, using original:', resizeError);
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        const newPhoto = {
          id,
          file: fileToUpload,
          originalFile: file,
          preview: e.target.result,
          url: e.target.result,
          filename: file.name,
          size: fileToUpload.size,
          timestamp: new Date().toISOString()
        };
        
        setAdditionalPhotos(prev => [...prev, newPhoto]);
        setHasUnsavedChanges(true);
      };
      reader.readAsDataURL(fileToUpload);
      
    } catch (error) {
      console.error('Additional photo upload failed:', error);
      setMsg({
        visible: true,
        title: '업로드 실패',
        msg: '추가 사진 업로드에 실패했습니다.'
      });
    }
  };

  // 저장 핸들러 - 로컬 저장만 수행 (S3 업로드는 Summary에서)
  const handleSave = async () => {
    try {
      // Zustand store에 이미 저장된 이미지 데이터 확인
      if (!images || Object.keys(images).length === 0) {
        setMsg({
          visible: true,
          title: '저장 실패',
          msg: '저장할 이미지가 없습니다.'
        });
        return;
      }
      
      // 추가 사진도 함께 저장
      const allImages = {
        ...images,
        additionalPhotos: additionalPhotos
      };
      
      // Zustand store 업데이트
      setDiaryImages(id, allImages);
      
      // sessionStorage에 메타데이터 업데이트
      try {
        const metaDataOnly = {
          diaryId: id,
          images: Object.entries(images).map(([type, photo]) => ({
            type,
            filename: photo.filename || photo.file?.name || type,
            size: photo.size || photo.file?.size || 0,
            hasFile: true,
            timestamp: photo.timestamp || new Date().toISOString()
          })),
          additionalPhotos: additionalPhotos.map(photo => ({
            id: photo.id,
            filename: photo.filename,
            size: photo.size,
            timestamp: photo.timestamp
          })),
          round: getCurrentTimes(),
          updatedAt: new Date().toISOString(),
          status: 'saved_locally' // 로컬 저장 상태 표시
        };
        
        sessionStorage.setItem('orthodontic_diary_images_meta', JSON.stringify(metaDataOnly));
      } catch (storageError) {
        console.warn('SessionStorage update failed:', storageError);
        // 실패해도 계속 진행
      }
      
      // 저장 성공
      setMsg({
        visible: true,
        title: '저장 완료',
        msg: '사진이 임시 저장되었습니다. 최종 저장은 요약 페이지에서 진행됩니다.',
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
  const handleBulkUpload = async (files) => {
    const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
      setMsg({
        visible: true,
        title: '업로드 실패',
        msg: '이미지 파일을 선택해주세요.'
      });
      return;
    }
    
    if (imageFiles.length > MAX_BULK_UPLOAD) {
      setMsg({
        visible: true,
        title: '업로드 실패',
        msg: `한 번에 최대 ${MAX_BULK_UPLOAD}장까지만 업로드할 수 있습니다.`
      });
      return;
    }
    
    // FileReader로 모든 이미지 읽기 (리사이징 포함)
    const pendingList = [];
    let loadedCount = 0;
    
    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i];
      
      try {
        // 이미지 리사이징
        let fileToProcess = file;
        try {
          const resizedFile = await resizeFile(
            file,
            1500,    // width
            1500,    // height
            'PNG',   // imageType
            100,     // imageQuality
            0,       // rotation
            'file'   // outputType
          );
          fileToProcess = resizedFile;
        } catch (resizeError) {
          console.warn('Image resize failed for bulk upload, using original:', resizeError);
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
          pendingList.push({
            id: `pending_${Date.now()}_${i}`,
            file: fileToProcess,  // 리사이즈된 파일 사용
            originalFile: file,   // 원본 파일 정보 보관
            preview: e.target.result,
            assignedType: null,
            filename: file.name   // 파일명 추가
          });
          
          loadedCount++;
          if (loadedCount === imageFiles.length) {
            setPendingPhotos(pendingList);
            setShowBulkUpload(true);
            // AI 자동 분류 시작
            handleAIClassification(pendingList);
          }
        };
        reader.readAsDataURL(fileToProcess);
      } catch (error) {
        console.error('Error processing file for bulk upload:', error);
        loadedCount++;
        if (loadedCount === imageFiles.length && pendingList.length > 0) {
          setPendingPhotos(pendingList);
          setShowBulkUpload(true);
          // AI 자동 분류 시작
          handleAIClassification(pendingList);
        }
      }
    }
  };
  
  // AI 자동 분류 핸들러
  const handleAIClassification = async (photos) => {
    if (photos.length === 0) return;
    
    console.log('AI 자동 분류 시작:', photos.length + '개 사진');
    setIsClassifying(true);
    
    try {
      // FormData 생성
      const formData = new FormData();
      photos.forEach(photo => {
        formData.append('files', photo.file);
        console.log('FormData에 추가:', photo.filename, photo.file.size + ' bytes');
      });
      
      // AI 분류 API 호출
      const apiUrl = process.env.REACT_APP_AI_API_URL || 'https://deepimg.iclocorp.com:8000';
      console.log('AI API 호출:', `${apiUrl}/batch/classify?threshold=0.4`);
      
      const response = await fetch(`${apiUrl}/batch/classify?threshold=0.4`, {
        method: 'POST',
        body: formData
      });
      
      console.log('AI API 응답 상태:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('AI 분류 결과:', data);
        
        // 분류 결과를 사진에 적용
        setPendingPhotos(prevPhotos => {
          return prevPhotos.map(photo => {
            // 파일명으로 매칭 - 확장자 제거하고 비교
            const photoNameWithoutExt = photo.filename.replace(/\.[^/.]+$/, '');
            const result = data.results?.find(r => {
              const resultNameWithoutExt = r.filename.replace(/\.[^/.]+$/, '');
              return resultNameWithoutExt === photoNameWithoutExt;
            });
            console.log(`사진 ${photo.filename} 매칭 결과:`, result);
            
            if (result && result.final_flag) {
              const mappedType = AI_FLAG_TO_TYPE_MAP[result.final_flag];
              console.log(`AI 플래그 "${result.final_flag}" → 타입 "${mappedType}"`);
              
              // 이미 할당된 타입이 있는지 확인
              const isTypeAlreadyAssigned = prevPhotos.some(p => 
                p.id !== photo.id && p.assignedType === mappedType
              );
              
              // 기존 이미지에 이미 해당 타입이 있는지 확인
              const isTypeInExistingImages = images[mappedType];
              
              // 타입이 이미 사용중이 아닐 때만 할당
              if (mappedType && !isTypeAlreadyAssigned && !isTypeInExistingImages) {
                console.log(`사진 ${photo.filename}에 타입 "${mappedType}" 할당 (신뢰도: ${result.prob})`);
                return { ...photo, assignedType: mappedType, aiConfidence: result.prob };
              } else {
                console.log(`타입 "${mappedType}" 이미 사용중 또는 매핑 없음`);
              }
            }
            return photo;
          });
        });
        
        setMsg({
          visible: true,
          title: 'AI 분류 완료',
          msg: 'AI가 사진을 자동으로 분류했습니다. 필요시 수정해주세요.',
          isSuccess: true
        });
      } else {
        console.error('AI API 응답 오류:', response.status, await response.text());
      }
    } catch (error) {
      console.error('AI classification error:', error);
      // AI 분류 실패해도 계속 진행 가능
    } finally {
      setIsClassifying(false);
    }
  };
  
  // 사진 타입 할당
  const assignPhotoType = (photoId, type) => {
    setPendingPhotos(prev => {
      // If assigning to null (removing), just update the photo
      if (type === null) {
        return prev.map(photo => 
          photo.id === photoId 
            ? { ...photo, assignedType: null }
            : photo
        );
      }
      
      // When assigning to a type that already has an existing image,
      // remove the existing image from the main images state
      if (images[type]) {
        setImages(prevImages => {
          const newImages = { ...prevImages };
          delete newImages[type];
          return newImages;
        });
        setHasUnsavedChanges(true);
      }
      
      // Check if the target type already has a photo assigned
      const existingPhotoWithType = prev.find(p => p.assignedType === type);
      
      return prev.map(photo => {
        // If this is the photo being dragged
        if (photo.id === photoId) {
          return { ...photo, assignedType: type };
        }
        // If this photo currently has the target type, unassign it (swap)
        else if (existingPhotoWithType && photo.id === existingPhotoWithType.id) {
          return { ...photo, assignedType: null };
        }
        // Otherwise, keep the photo as is
        return photo;
      });
    });
  };
  
  // 일괄 업로드 적용
  const applyBulkUpload = async () => {
    const newImages = { ...images };
    
    // 각 사진에 대해 로컬 저장만 처리 (S3 업로드는 Summary에서)
    for (const photo of pendingPhotos) {
      if (photo.assignedType) {
        newImages[photo.assignedType] = {
          file: photo.file,
          originalFile: photo.originalFile,
          preview: photo.preview,
          url: photo.preview,
          filename: photo.originalFile?.name || photo.file.name,
          size: photo.file.size,
          type: photo.assignedType,
          timestamp: new Date().toISOString(),
          hasAiResult: false
        };
      }
    }
    
    setImages(newImages);
    
    // Zustand store에 전체 데이터 저장
    setDiaryImages(id, newImages);
    
    // sessionStorage에 메타데이터만 저장
    try {
      const metaDataOnly = {
        diaryId: id,
        images: Object.entries(newImages).map(([photoType, photo]) => ({
          type: photoType,
          filename: photo.filename || photoType,
          size: photo.size || 0,
          hasFile: true,
          timestamp: photo.timestamp
        })),
        round: getCurrentTimes(),
        updatedAt: new Date().toISOString()
      };
      
      sessionStorage.setItem('orthodontic_diary_images_meta', JSON.stringify(metaDataOnly));
    } catch (storageError) {
      console.warn('SessionStorage update failed:', storageError);
    }
    
    setShowBulkUpload(false);
    setPendingPhotos([]);
    setHasUnsavedChanges(true);
  };


  // AI 검진 실행 함수
  const handleAIDetection = async () => {
    // 상악/하악 사진이 하나도 없으면 검진 건너뛰고 바로 비교 페이지로 이동
    if (!images.maxilla && !images.mandible) {
      // 빈 검진 결과 데이터 저장
      const emptyCheckupData = {
        diaryId: id,
        checkupResult: {
          maxilla: { resin: [], inlay: [], crown: [], implant: [] },
          mandible: { resin: [], inlay: [], crown: [], implant: [] }
        },
        aiReport: {
          maxilla: { resin: [], inlay: [], crown: [], implant: [] },
          mandible: { resin: [], inlay: [], crown: [], implant: [] }
        },
        updatedAt: new Date().toISOString()
      };
      
      sessionStorage.setItem('orthodontic_diary_checkup', JSON.stringify(emptyCheckupData));
      
      // 바로 비교 페이지로 이동
      navigate(`/main/orthodontic-diary-compare/${id}`);
      return;
    }

    setIsDetecting(true);
    setDetectionProgress({ upper: null, lower: null });
    
    try {
      // 상악 검진
      let upperResult = null;
      if (images.maxilla?.file) {
        setDetectionProgress(prev => ({ ...prev, upper: 'detecting' }));
        const formData = new FormData();
        formData.append('file', images.maxilla.file);
        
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
      if (images.mandible?.file) {
        setDetectionProgress(prev => ({ ...prev, lower: 'detecting' }));
        const lowerFormData = new FormData();
        lowerFormData.append('file', images.mandible.file);
        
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
    <div className="orthodontic-diary-upload">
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
      <BulkUploadModal
        isOpen={showBulkUpload}
        onClose={() => {
          setShowBulkUpload(false);
          setPendingPhotos([]);
        }}
        pendingPhotos={pendingPhotos}
        images={images}
        onAssignPhoto={assignPhotoType}
        onApply={applyBulkUpload}
        isClassifying={isClassifying}
        photoCategories={PHOTO_CATEGORIES}
      />
      
      {/* AI 검진 진행 모달 */}
      <AIDetectionModal
        isOpen={isDetecting}
        detectionProgress={detectionProgress}
        hasMaxilla={!!images.maxilla}
        hasMandible={!!images.mandible}
      />
      
      {/* AI 검진 완료 모달 */}
      <AICompleteModal
        isOpen={showAICompleteModal}
        onClose={() => setShowAICompleteModal(false)}
        onNext={() => {
          setShowAICompleteModal(false);
          navigate(`/main/orthodontic-diary-checkup/${id}`);
        }}
      />
      
      <Card className="treatment-card">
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
            hasPhotos={Object.keys(images).length > 0}
            onAIDetection={handleAIDetection}
          />
        )}
        
        <CardBody>    
          {selectHospitalIsLinked && isOpenPermission ? (
            <>
              {/* 안내 메시지 및 일괄 업로드 */}
              <Card className="upload-info-card">
                <CardBody>
                  <div className="upload-info-content">
                    <div className="upload-info-text">
                      <h3>
                        사진 업로드
                      </h3>
                      <p>
                        각 위치에 맞춰 사진을 업로드해주세요. 드래그 앤 드롭으로도 업로드 가능합니다.
                      </p>
                    </div>
                    <div className="upload-buttons">
                      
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
                        className="bulk-upload-button"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                          <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                        여러 장 업로드
                      </Button>
                      
                      <div
                        className="drag-upload-area"
                        data-dragging={isDraggingBulk}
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

              <div className="photo-sections-container">
                {/* 구강내 사진 섹션 */}
                <div className="photo-section">
                  <div className="section-header intraoral-header">
                    <div className="section-icon">🦷</div>
                    <h3 className="section-title">구강내 사진</h3>
                  </div>
                  <div className="photo-grid intraoral-grid">
                    {Object.entries(PHOTO_CATEGORIES.intraoral.types).map(([type, info]) => (
                      <PhotoUploadCard
                        key={type}
                        type={type}
                        photo={images[type]}
                        onUpload={handlePhotoUpload}
                        onDelete={handlePhotoDelete}
                        onView={setViewPhoto}
                        label={info.label}
                      />
                    ))}
                  </div>
                </div>
                
                {/* 구외 사진 섹션 */}
                <div className="external-photo-section">
                  <div className="section-header extraoral-header">
                    <div className="section-icon">👤</div>
                    <h3 className="section-title">구외 사진</h3>
                  </div>
                  <div className="photo-grid extraoral-grid">
                    {Object.entries(PHOTO_CATEGORIES.extraoral.types).map(([type, info]) => (
                      <PhotoUploadCard
                        key={type}
                        type={type}
                        photo={images[type]}
                        onUpload={handlePhotoUpload}
                        onDelete={handlePhotoDelete}
                        onView={setViewPhoto}
                        label={info.label}
                      />
                    ))}
                  </div>
                </div>
                
                {/* X-ray 사진 섹션 */}
                <div className="xray-section">
                  <div className="section-header xray-header">
                    <div className="section-icon">🩻</div>
                    <h3 className="section-title">X-ray</h3>
                  </div>
                  <div className="xray-grid">
                    {Object.entries(PHOTO_CATEGORIES.xray.types).map(([type, info]) => (
                      <div key={type} className="xray-item">
                        <p className="xray-label">{info.label}</p>
                        <PhotoUploadCard
                          type={type}
                          photo={images[type]}
                          onUpload={handlePhotoUpload}
                          onDelete={handlePhotoDelete}
                          onView={setViewPhoto}
                        />
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* 추가 사진 섹션 */}
                <div className="additional-section">
                  <div className="section-header additional-header">
                    <div className="section-icon">➕</div>
                    <h3 className="section-title">추가 사진</h3>
                  </div>
                  <div className="photo-grid additional-grid">
                    {additionalPhotos.map(photo => (
                      <PhotoUploadCard
                        key={photo.id}
                        type={photo.id}
                        photo={photo}
                        onUpload={() => {}}
                        onDelete={handlePhotoDelete}
                        onView={setViewPhoto}
                        label="추가 사진"
                      />
                    ))}
                    <div className="additional-photos-container">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file && file.type.startsWith('image/')) {
                            handleAdditionalPhotoUpload(file);
                          }
                        }}
                        style={{ display: 'none' }}
                        id="additional-photo-input"
                      />
                      <button
                        className="add-photo-button"
                        onClick={() => document.getElementById('additional-photo-input').click()}
                      >
                        <div className="add-icon">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                          </svg>
                        </div>
                        <span>사진 추가</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="no-permission">
              <h3>해당 화면을 볼 수 있는 권한이 없습니다.</h3>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};