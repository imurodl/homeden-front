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
  EyeIcon, SyncIcon, TrashIcon, CameraIcon, UserIcon,
  ToothIcon, CameraRetroIcon
} from 'components/icons/Icons';
import { SvgIcon } from "@progress/kendo-react-common";
import { arrowRightIcon } from "@progress/kendo-svg-icons";

import { MessageDialog } from 'components/common/MessageDialog';
import { PageHeader } from 'components/common/PageHeader';
import { OrthodonticTopBar } from 'components/orthodontic/OrthodonticTopBar';
import { 
  useGet, usePost,
  useSelectHospitalStore,
  useLoginInfoStore,
  useSelectHospitalIsLinkedStore,
  FullLoading,
  getFormatDate
} from 'libs';

// 사진 타입 정의
const PHOTO_TYPES = {
  'upper_occlusal': { label: '상악 교합면', order: 1 },
  'frontal': { label: '정면', order: 2 },
  'right_buccal': { label: '우측', order: 3 },
  'left_buccal': { label: '좌측', order: 4 },
  'lower_occlusal': { label: '하악 교합면', order: 5 },
  'panoramic': { label: 'Panoramic', order: 6 },
  'cephalometric': { label: 'Cephalometric', order: 7 }
};

// 사진 업로드 카드 컴포넌트
const PhotoUploadCard = ({ type, photo, onUpload, onDelete, onView }) => {
  const fileInputRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  
  const handleCardClick = () => {
    if (!photo) {
      fileInputRef.current?.click();
    }
  };
  
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onUpload(type, file);
    }
  };
  
  const isXrayType = type === 'panoramic' || type === 'cephalometric';
  
  return (
    <div 
      className="photo-upload-card"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleCardClick}
      style={{
        position: 'relative',
        border: '2px solid #e5e7eb',
        borderRadius: '12px',
        overflow: 'hidden',
        cursor: photo ? 'default' : 'pointer',
        transition: 'all 0.2s ease',
        backgroundColor: photo ? '#f9fafb' : '#ffffff',
        transform: isHovered && !photo ? 'translateY(-2px)' : 'translateY(0)',
        boxShadow: isHovered && !photo ? '0 4px 12px rgba(0, 0, 0, 0.1)' : '0 1px 3px rgba(0, 0, 0, 0.05)',
        aspectRatio: type === 'panoramic' ? '1.5/1' : (type === 'cephalometric' ? '1/1' : '4/3'),
        minHeight: isXrayType ? '180px' : '200px'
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
                  fileInputRef.current?.click();
                }}
                themeColor="primary"
                size="small"
                style={{
                  backgroundColor: 'rgba(99, 102, 241, 0.9)',
                  border: 'none',
                  color: 'white'
                }}
              >
                <SyncIcon size={14} style={{ marginRight: '4px' }} /> 변경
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
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            backgroundColor: '#eff6ff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '12px'
          }}>
            <CameraIcon size={28} />
          </div>
          <p style={{
            fontSize: '14px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '4px'
          }}>
            {PHOTO_TYPES[type].label}
          </p>
          <p style={{
            fontSize: '12px',
            color: '#6b7280'
          }}>
            클릭하여 업로드
          </p>
        </div>
      )}
    </div>
  );
};


export const OrthodonticDiaryUpload = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {selectHospital} = useSelectHospitalStore();
  const {loginInfo} = useLoginInfoStore();
  const {selectHospitalIsLinked} = useSelectHospitalIsLinkedStore();
  const [msg, setMsg] = useState({visible: false});
  const [photos, setPhotos] = useState({});
  const [viewPhoto, setViewPhoto] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isOpenPermission, setIsOpenPermission] = useState(true);

  // 기존 데이터 조회
  const { data: diaryData, isLoading: isDataLoading } = useGet(
    `/v1/dentist/orthodontic-diary/${id}`,
    [`getOrthodonticDiary`, id],
    0,
    true,
    false
  );

  // 기존 사진 데이터 로드
  useEffect(() => {
    if (diaryData?.data?.photos) {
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
    }
  }, [diaryData]);
  
  // 사진 업로드 핸들러
  const handlePhotoUpload = (type, file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setPhotos(prev => ({
        ...prev,
        [type]: {
          file,
          preview: e.target.result,
          hasAiResult: false
        }
      }));
      setHasUnsavedChanges(true);
    };
    reader.readAsDataURL(file);
  };
  
  // 사진 삭제 핸들러
  const handlePhotoDelete = (type) => {
    setPhotos(prev => {
      const newPhotos = { ...prev };
      delete newPhotos[type];
      return newPhotos;
    });
    setHasUnsavedChanges(true);
  };

  // 저장 핸들러
  const handleSave = async () => {
    setIsLoading(true);
    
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
        .filter(([type, photo]) => photo.id && !photo.file)
        .map(([type, photo]) => photo.id);
      
      formData.append('existingPhotoIds', JSON.stringify(existingPhotoIds));
      formData.append('newPhotoTypes', JSON.stringify(newPhotos));
      
      // API 호출 (임시 - 실제 API로 변경 필요)
      // const response = await postFormData(`/v1/dentist/orthodontic-diary/${id}/photos`, formData);
      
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
    } finally {
      setIsLoading(false);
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
              {/* 환자 정보 */}
              <Card style={{ marginBottom: '24px', backgroundColor: '#f9fafb' }}>
                <CardBody style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      backgroundColor: '#e0e7ff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <UserIcon size={24} />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>
                        {diaryData?.data?.patient_name || '-'}
                      </h3>
                      <p style={{ margin: 0, fontSize: '14px', color: '#6b7280' }}>
                        {diaryData?.data?.patient_phone || '-'}
                      </p>
                    </div>
                    <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                      <p style={{ margin: 0, fontSize: '13px', color: '#9ca3af' }}>교정 시작일</p>
                      <p style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: '#374151' }}>
                        {getFormatDate(diaryData?.data?.orthodontic_start_date, 'yyyy-MM-dd') || '-'}
                      </p>
                    </div>
                  </div>
                </CardBody>
              </Card>
          
          {/* 구강 내 사진 섹션 */}
          <div style={{ marginBottom: '32px' }}>
            <h3 style={{ 
              fontSize: '18px', 
              fontWeight: '600', 
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <ToothIcon size={20} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> 구강 내 사진
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '16px'
            }}>
              {['upper_occlusal', 'lower_occlusal', 'frontal', 'right_buccal', 'left_buccal'].map(type => (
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
          <div style={{ marginBottom: '32px' }}>
            <h3 style={{ 
              fontSize: '18px', 
              fontWeight: '600', 
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <CameraRetroIcon size={20} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> X-ray 사진
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1.5fr 1fr',
              gap: '16px'
            }}>
              {['panoramic', 'cephalometric'].map(type => (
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
          
          {/* 액션 버튼 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '32px',
            paddingTop: '24px',
            borderTop: '1px solid #e5e7eb'
          }}>
            <Button
              onClick={() => navigate(-1)}
              fillMode="outline"
              size="large"
              style={{
                minWidth: '100px'
              }}
            >
              취소
            </Button>
            
            <div style={{ display: 'flex', gap: '12px' }}>
              <Button
                onClick={() => navigate(`/main/orthodontic-diary-checkup/${id}`)}
                fillMode="outline"
                themeColor="info"
                size="large"
                style={{
                  minWidth: '120px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                다음 단계로
                <SvgIcon icon={arrowRightIcon} size="small" style={{ marginLeft: '4px' }} />
              </Button>
              <Button
                onClick={handleSave}
                themeColor="primary"
                size="large"
                disabled={isLoading || Object.keys(photos).length === 0}
                style={{
                  minWidth: '120px'
                }}
              >
                {isLoading ? '저장 중...' : '저장'}
              </Button>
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