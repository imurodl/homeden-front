import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardHeader, CardTitle, CardBody } from "@progress/kendo-react-layout";
import { Button } from "@progress/kendo-react-buttons";
import { Input, TextArea } from "@progress/kendo-react-inputs";
import { DropDownList } from "@progress/kendo-react-dropdowns";
import { ImageUploader } from 'components/common/ImageUploader';
import { 
  usePut,
  useGet,
  useDelete,
  useSelectHospitalStore,
  updateImage,
} from 'libs';
import { MessageDialog } from 'components/common/MessageDialog';
import { useQueryClient } from '@tanstack/react-query';

export const StaffProfileEditor = ({ data, onUpdate }) => {
  const initialStaff = data?.staff || [];
  const [staffList, setStaffList] = useState(initialStaff);
  const [currentStaff, setCurrentStaff] = useState(null);
  const [originalStaff, setOriginalStaff] = useState(null); // 원본 데이터 추적
  const [saveState, setSaveState] = useState({ status: 'idle', message: '' }); // 저장 상태
  const [msg, setMsg] = useState({visible: false});
  const {selectHospital} = useSelectHospitalStore();
  const queryClient = useQueryClient();
  
  const positions = ["대표원장", "원장", "치위생사", "간호사", "코디네이터", "행정직원"];
  
  const specialties = [
    "통합치의학과 전문의",
    "구강악안면외과 전문의", 
    "소아치과 전문의",
    "치과교정과 전문의",
    "치과보철과 전문의",
    "치과보존과 전문의",
    "치주과 전문의",
    "구강내과 전문의",
    "기타"
  ];
  
  /* 의료진 정보 조회 */
  const { data: staffData, isLoading, error } = useGet(
    `/v1/member/staff/${selectHospital?.id}`,
    [`getStaffProfiles`, selectHospital?.id],
    0,
    !!selectHospital?.id,
    false
  );

  /* 조회된 의료진 정보를 상태에 반영 */
  React.useEffect(() => {
    console.log('[StaffProfileEditor] 의료진 조회 결과:', staffData);
    
    if (staffData?.data && Array.isArray(staffData.data)) {
      const convertedStaff = staffData.data.map(staff => {
        const originalSpecialty = staff.specialty || "";
        let selectedSpecialty = "";
        let customSpecialty = "";
        
        // 기존 specialty 값이 드롭다운 옵션에 있는지 확인
        if (originalSpecialty && specialties.includes(originalSpecialty)) {
          selectedSpecialty = originalSpecialty;
          customSpecialty = "";
        } else if (originalSpecialty) {
          // 드롭다운 옵션에 없는 값이면 "기타"로 설정하고 customSpecialty에 저장
          selectedSpecialty = "기타";
          customSpecialty = originalSpecialty;
        }
        
        return {
          id: staff.id,
          name: staff.name || "",
          position: staff.position || "",
          specialties: selectedSpecialty,
          customSpecialty: customSpecialty,
          education: staff.education || "",
          introduction: staff.introduction || "", 
          photo: (staff.profile_image_id && staff.profile_image_url) ? {
            file_id: staff.profile_image_id,
            file_url: staff.profile_image_url, // ImageUploader가 기대하는 형태
            filename: `profile_${staff.id}.jpg`,
            size: 0
          } : null
        };
      });
      
      console.log('[StaffProfileEditor] 변환된 의료진 데이터:', convertedStaff);
      setStaffList(convertedStaff);
    }
  }, [staffData]);

  // 변경사항 확인 함수
  const hasChanges = useCallback(() => {
    if (!currentStaff || !originalStaff) return false;
    
    return JSON.stringify(currentStaff) !== JSON.stringify(originalStaff);
  }, [currentStaff, originalStaff]);

  const handleAddStaff = () => {
    const newStaff = {
      id: Date.now(),
      name: "",
      position: "원장",
      specialties: "",
      customSpecialty: "", // 기타 선택시 입력값
      education: "",
      introduction: "",
      photo: {
        file_id: 0,
        filename: "",
        size: "",
        file_url: `${process.env.PUBLIC_URL}/front_resource/static/emptyImage2.png`
      }
    };
    
    setStaffList([...staffList, newStaff]);
    setCurrentStaff(newStaff);
    setOriginalStaff(JSON.parse(JSON.stringify(newStaff))); // 원본 데이터 설정
    setSaveState({ status: 'idle', message: '' });
  };
  
  const handleEditStaff = (staff) => {
    const staffCopy = {...staff};
    setCurrentStaff(staffCopy);
    setOriginalStaff(JSON.parse(JSON.stringify(staffCopy))); // 원본 데이터 설정
    setSaveState({ status: 'idle', message: '' });
  };
  
  const handleFieldChange = (field, value) => {
    setCurrentStaff(prev => ({
      ...prev,
      [field]: value
    }));
  };
  
  // 여러 필드를 동시에 업데이트하는 함수
  const handleMultipleFieldChange = (updates) => {
    setCurrentStaff(prev => ({
      ...prev,
      ...updates
    }));
  };
  
  /* 에러 메시지 출력 */
  const setError = (message) => {
    setMsg({visible: true, title: "이미지 업로드", msg: message});
  };

  /* 의료진 정보 저장 API */
  const { mutate: saveStaffProfiles } = usePut(
    [`saveStaffProfiles`, selectHospital?.id], 
    [], 
    0, 
    (data) => onSaveSuccess(data), 
    (error) => {
      setSaveState({ status: 'error', message: '저장 실패' });
      setMsg({visible: true, title: `의료진 저장`, msg: `의료진 정보 저장에 실패했습니다`});
    }
  );

  /* 의료진 삭제 API */
  const { mutate: deleteStaffProfile } = useDelete(
    [`deleteStaffProfile`], 
    [], 
    0, 
    (data) => onDeleteSuccess(data), 
    (error) => {
      console.error('[StaffProfileEditor] 삭제 API 에러:', error);
      setSaveState({ status: 'error', message: '삭제 실패' });
      setMsg({
        visible: true, 
        title: `의료진 삭제`, 
        msg: `의료진 삭제에 실패했습니다.\n에러: ${error?.message || '알 수 없는 오류'}`
      });
    }
  );

  const onSaveSuccess = (data) => {
    if(data?.success) {
      setSaveState({ status: 'success', message: '저장 완료' });
      
      // 저장 API 응답에서 업데이트된 의료진 정보가 있는지 확인
      let updatedStaffData = { ...currentStaff };
      
      if (data.data && data.data.length > 0) {
        const savedStaff = data.data[0];
        updatedStaffData = {
          ...currentStaff,
          id: savedStaff.id || currentStaff.id,
          // 이미지 정보가 응답에 포함되어 있다면 업데이트
          ...(savedStaff.profile_image_id && savedStaff.profile_image_url && {
            photo: {
              file_id: savedStaff.profile_image_id,
              file_url: savedStaff.profile_image_url,
              filename: `profile_${savedStaff.id}.jpg`,
              size: 0
            }
          })
        };
      }
      
      // 원본 데이터를 업데이트된 데이터로 교체 (변경사항 초기화)
      setOriginalStaff(JSON.parse(JSON.stringify(updatedStaffData)));
      setCurrentStaff(updatedStaffData);
      
      // 로컬 상태에서 해당 의료진 정보 업데이트
      const updatedStaffList = staffList.map(staff => 
        staff.id === currentStaff.id ? updatedStaffData : staff
      );
      setStaffList(updatedStaffList);
      
      // onUpdate 호출 제거 - 중복 API 요청 방지
      // if (onUpdate) {
      //   onUpdate(updatedStaffList);
      // }
      
      // 3초 후 상태 메시지 제거
      setTimeout(() => {
        setSaveState({ status: 'idle', message: '' });
      }, 3000);
    } else {
      setSaveState({ status: 'error', message: '저장 실패' });
      setMsg({visible: true, title: "의료진 저장", msg: data?.message});
    }
  };

  const onDeleteSuccess = (data) => {
    if(data?.success) {
      setSaveState({ status: 'success', message: '삭제 완료' });
      
      // 로컬 상태에서 해당 의료진 제거
      const updatedStaffList = staffList.filter(staff => staff.id !== currentStaff.id);
      setStaffList(updatedStaffList);
      
      // 편집 모드 종료
      setCurrentStaff(null);
      setOriginalStaff(null);
      
      // onUpdate 호출 제거 - 중복 API 요청 방지
      // if (onUpdate) {
      //   onUpdate(updatedStaffList);
      // }
      
      setMsg({visible: true, title: "의료진 삭제", msg: "의료진이 성공적으로 삭제되었습니다", isSuccess: true});
      
      // 3초 후 상태 메시지 제거
      setTimeout(() => {
        setSaveState({ status: 'idle', message: '' });
      }, 3000);
    } else {
      setSaveState({ status: 'error', message: '삭제 실패' });
      setMsg({visible: true, title: "의료진 삭제", msg: data?.message || "의료진 삭제에 실패했습니다"});
    }
  };

  const handleDeleteStaff = (staffId, staffName) => {
    console.log('[StaffProfileEditor] 삭제 시도:', {
      staffId,
      staffName,
      selectHospital,
      hospitalId: selectHospital?.id
    });

    if (!selectHospital?.id) {
      setMsg({visible: true, title: "삭제 실패", msg: "병원 정보를 찾을 수 없습니다."});
      return;
    }

    const confirmed = window.confirm(`정말로 "${staffName || '이름 미입력'}" 의료진을 삭제하시겠습니까?\n\n이 작업은 되돌릴 수 없습니다.`);
    if (!confirmed) return;

    setSaveState({ status: 'saving', message: '삭제 중...' });
    
    const deleteUrl = `/v1/member/staff/${selectHospital.id}/${staffId}`;
    console.log('[StaffProfileEditor] 삭제 API 호출:', deleteUrl);
    
    // API 호출 - URL 문자열만 전달 (useDelete 훅의 올바른 사용법)
    deleteStaffProfile(deleteUrl);
  };

  // 새로 추가된 의료진인지 확인하는 함수
  const isNewStaff = (staffId) => {
    return typeof staffId !== 'number' || 
           staffId > 9000000000000000 || // Date.now() 범위
           String(staffId).length > 10; // 일반적인 DB ID보다 긴 경우
  };

  // 새로 추가된 의료진 취소 (로컬에서만 제거)
  const handleCancelNewStaff = () => {
    if (hasChanges()) {
      const confirmed = window.confirm('작성 중인 내용이 있습니다. 정말 취소하시겠습니까?');
      if (!confirmed) return;
    }

    // 로컬 상태에서 제거
    const updatedStaffList = staffList.filter(staff => staff.id !== currentStaff.id);
    setStaffList(updatedStaffList);
    
    // 편집 모드 종료
    setCurrentStaff(null);
    setOriginalStaff(null);
    setSaveState({ status: 'idle', message: '' });
  };

  const handlePhotoUpdate = async (fileId) => {
    if (fileId) {
      handleFieldChange('photo', {
        file_id: fileId
      });
    }
  };

  const handleSave = async (isAutoSave = false) => {
    if (!isAutoSave) {
      setSaveState({ status: 'saving', message: '저장 중...' });
    }
    
    // 대표원장, 원장일 때 전문분야 필수 체크
    const requiresSpecialty = currentStaff.position === "대표원장" || currentStaff.position === "원장";
    if (requiresSpecialty && !currentStaff.specialties) {
      setSaveState({ status: 'error', message: '전문분야는 필수입니다' });
      setMsg({visible: true, title: "저장 실패", msg: "대표원장과 원장은 전문분야를 선택해야 합니다."});
      return;
    }
    
    // 기타 선택시 customSpecialty 값 체크
    if (requiresSpecialty && currentStaff.specialties === "기타" && !currentStaff.customSpecialty) {
      setSaveState({ status: 'error', message: '전문분야를 입력해주세요' });
      setMsg({visible: true, title: "저장 실패", msg: "기타를 선택한 경우 전문분야를 직접 입력해야 합니다."});
      return;
    }
    
    // 프로필 이미지 업로드 처리
    let profileImageId = null;
    if (currentStaff.photo && currentStaff.photo.file_id) {
      profileImageId = currentStaff.photo.file_id;
    }
    
    // 새로운 의료진인지 확인 (Date.now()로 생성된 임시 ID인지 체크)
    const isNewStaff = typeof currentStaff.id !== 'number' || 
                       currentStaff.id > 9000000000000000 || // Date.now() 범위
                       String(currentStaff.id).length > 10; // 일반적인 DB ID보다 긴 경우
    
    // 전문분야 값 결정
    let specialtyValue = "";
    if (requiresSpecialty) {
      if (currentStaff.specialties === "기타") {
        specialtyValue = currentStaff.customSpecialty || "";
      } else {
        specialtyValue = currentStaff.specialties || "";
      }
    }
    
    const apiData = [{
      id: isNewStaff ? null : currentStaff.id,
      hospitalId: selectHospital?.id,
      name: currentStaff.name || "",
      position: currentStaff.position || "",
      specialty: specialtyValue,
      education: currentStaff.education || "",
      introduction: currentStaff.introduction || "",
      profileImageId: profileImageId
    }];

    console.log('[StaffProfileEditor] 저장 요청 데이터:', apiData);

    // API 호출
    saveStaffProfiles({url: `/v1/member/staff`, body: apiData});
  };

  const handleCancel = () => {
    if (hasChanges()) {
      const confirmed = window.confirm('변경사항이 있습니다. 정말 취소하시겠습니까?');
      if (!confirmed) return;
    }
    
    setCurrentStaff(null);
    setOriginalStaff(null);
    setSaveState({ status: 'idle', message: '' });
  };

  return (
    <Card className="staff-profile-editor">
      <CardHeader>
        <CardTitle>의료진 프로필 관리</CardTitle>
      </CardHeader>
      <CardBody>
        <div className="staff-editor-layout">
          <div className="staff-list-panel">
            <div className="staff-list-header">
              <h4>의료진 목록</h4>
              <Button look="outline" onClick={handleAddStaff}>새 의료진 추가</Button>
            </div>
            <div className="staff-list">
              {staffList.map(staff => (
                <div 
                  key={staff.id} 
                  className={`staff-list-item ${currentStaff && currentStaff.id === staff.id ? 'active' : ''} ${currentStaff && currentStaff.id === staff.id && hasChanges() ? 'has-changes' : ''}`}
                  onClick={() => handleEditStaff(staff)}
                >
                  <div className="staff-item-info">
                    <div className="staff-item-name">
                      {staff.name || '이름 미입력'}
                      {currentStaff && currentStaff.id === staff.id && hasChanges() && (
                        <span className="changes-indicator"> •</span>
                      )}
                    </div>
                    <div className="staff-item-position">{staff.position}</div>
                  </div>
                </div>
              ))}
              
              {staffList.length === 0 && (
                <div className="no-staff-message">
                  등록된 의료진이 없습니다. 새 의료진을 추가해주세요.
                </div>
              )}
            </div>
          </div>
          
          {currentStaff && (
            <div className="staff-edit-panel">
              <div className="staff-edit-header">
                <h4>의료진 정보 편집</h4>
                {saveState.status !== 'idle' && (
                  <div className={`save-status ${saveState.status}`}>
                    {saveState.status === 'saving' && <span className="saving-spinner">⟳</span>}
                    {saveState.message}
                  </div>
                )}
              </div>
              
              <div className="staff-edit-form">
                <div className="staff-photo-section">
                  <label>프로필 사진</label>
                  <ImageUploader 
                    key={`staff-photo-${currentStaff.id}`}
                    data={currentStaff.photo} 
                    width="200px" 
                    height="200px" 
                    prefix="hospital/staff" 
                    onChangeFileId={handlePhotoUpdate}
                    isResize={true}
                    resizeWidth={400}
                    resizeHeight={400}
                    resizeImageType="PNG"
                    resizeImageQuality={100}
                    resizeRotation={0}
                    resizeOutputType="base64"
                  />
                  <div className="photo-guidelines">
                    권장 크기: 400x400px<br/>
                    최대 파일 크기: 5MB<br/>
                    지원 형식: JPG, PNG
                  </div>
                </div>
                
                <div className="staff-info-section">
                  <div className="form-row">
                    <div className="form-group">
                      <label>이름</label>
                      <Input 
                        value={currentStaff.name} 
                        onChange={e => handleFieldChange('name', e.value)} 
                        placeholder="의료진 이름을 입력하세요"
                      />
                    </div>
                    <div className="form-group">
                      <label>직책</label>
                      <DropDownList 
                        data={positions} 
                        value={currentStaff.position}
                        onChange={e => {
                          console.log('[StaffProfileEditor] 직책 변경:', e.value);
                          // 직책 변경시 전문분야도 함께 초기화
                          if (e.value !== "대표원장" && e.value !== "원장") {
                            handleMultipleFieldChange({
                              position: e.value,
                              specialties: '',
                              customSpecialty: ''
                            });
                          } else {
                            handleFieldChange('position', e.value);
                          }
                        }}
                      />
                    </div>
                  </div>
                  
                  {/* 전문분야는 대표원장, 원장일 때만 표시 */}
                  {(currentStaff.position === "대표원장" || currentStaff.position === "원장") && (
                    <div className="form-group">
                      <label>전문 분야 <span style={{color: 'red'}}>*</span></label>
                      <DropDownList 
                        data={specialties}
                        value={currentStaff.specialties || null}
                        onChange={e => {
                          console.log('[StaffProfileEditor] 전문분야 변경:', e.value, '현재값:', currentStaff.specialties);
                          // 기타가 아닌 값 선택시 customSpecialty도 함께 초기화
                          if (e.value !== "기타") {
                            console.log('[StaffProfileEditor] 기타가 아닌 값 선택, customSpecialty 초기화');
                            handleMultipleFieldChange({
                              specialties: e.value,
                              customSpecialty: ''
                            });
                          } else {
                            handleFieldChange('specialties', e.value);
                          }
                        }}
                        placeholder="전문 분야를 선택하세요"
                      />
                      {/* 기타 선택시 입력창 표시 */}
                      {currentStaff.specialties === "기타" && (
                        <Input 
                          value={currentStaff.customSpecialty || ''} 
                          onChange={e => {
                            console.log('[StaffProfileEditor] customSpecialty 변경:', e.value);
                            handleFieldChange('customSpecialty', e.value);
                          }} 
                          placeholder="전문 분야를 직접 입력하세요"
                          style={{marginTop: '8px'}}
                        />
                      )}
                    </div>
                  )}
                  
                  <div className="form-group">
                    <label>학력 및 경력</label>
                    <TextArea 
                      value={currentStaff.education} 
                      onChange={e => handleFieldChange('education', e.value)} 
                      rows={3}
                      placeholder="학력 및 경력 사항을 입력하세요"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>소개</label>
                    <TextArea 
                      value={currentStaff.introduction} 
                      onChange={e => handleFieldChange('introduction', e.value)} 
                      rows={5}
                      placeholder="의료진 소개 내용을 입력하세요"
                    />
                  </div>
                  
                  <div className="form-actions">
                    <div className="form-actions-left">
                      {currentStaff.id && !isNewStaff(currentStaff.id) && (
                        <Button 
                          look="outline" 
                          themeColor="error"
                          onClick={() => handleDeleteStaff(currentStaff.id, currentStaff.name)}
                          disabled={saveState.status === 'saving'}
                        >
                          삭제
                        </Button>
                      )}
                    </div>
                    <div className="form-actions-right">
                      {isNewStaff(currentStaff.id) ? (
                        // 새로 추가된 의료진: 취소 + 저장
                        <>
                          <Button 
                            look="outline" 
                            onClick={handleCancelNewStaff}
                            disabled={saveState.status === 'saving'}
                          >
                            취소
                          </Button>
                          <Button 
                            themeColor="primary" 
                            onClick={() => handleSave(false)}
                            disabled={saveState.status === 'saving'}
                          >
                            {saveState.status === 'saving' ? '저장 중...' : '추가'}
                          </Button>
                        </>
                      ) : (
                        // 기존 의료진: 취소 + 저장
                        <>
                          <Button 
                            look="outline" 
                            onClick={handleCancel}
                          >
                            취소
                          </Button>
                          <Button 
                            themeColor="primary" 
                            onClick={() => handleSave(false)}
                            disabled={!hasChanges() || saveState.status === 'saving'}
                          >
                            {saveState.status === 'saving' ? '저장 중...' : '저장'}
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardBody>
      
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />

      <style>{`
        .staff-editor-layout {
          display: flex;
          gap: 24px;
        }
        
        .staff-list-panel {
          flex: 1;
          max-width: 300px;
          border-right: 1px solid #eaeaea;
          padding-right: 24px;
        }
        
        .staff-edit-panel {
          flex: 2;
        }
        
        .staff-list-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }
        
        .staff-list-header h4 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
        }
        
        .staff-edit-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }
        
        .staff-edit-header h4 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
        }
        
        .save-status {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 12px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 500;
        }
        
        .save-status.saving {
          background-color: #fff3cd;
          color: #856404;
          border: 1px solid #ffeaa7;
        }
        
        .save-status.success {
          background-color: #d4edda;
          color: #155724;
          border: 1px solid #c3e6cb;
        }
        
        .save-status.error {
          background-color: #f8d7da;
          color: #721c24;
          border: 1px solid #f5c6cb;
        }
        
        .saving-spinner {
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        .staff-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          max-height: 500px;
          overflow-y: auto;
        }
        
        .staff-list-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          border-radius: 8px;
          background-color: #f8faff;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
        }
        
        .staff-list-item:hover {
          background-color: #eef2ff;
        }
        
        .staff-list-item.active {
          background-color: #e0e7ff;
          border-left: 3px solid #4263eb;
        }
        
        .staff-list-item.has-changes {
          border-left: 3px solid #f59e0b;
          background-color: #fef3c7;
        }
        
        .staff-list-item.has-changes:hover {
          background-color: #fde68a;
        }
        
        .staff-item-name {
          font-weight: 500;
          margin-bottom: 4px;
          display: flex;
          align-items: center;
        }
        
        .changes-indicator {
          color: #f59e0b;
          font-size: 16px;
          margin-left: 4px;
        }
        
        .staff-item-position {
          font-size: 12px;
          color: #666;
        }
        
        .no-staff-message {
          padding: 24px 16px;
          text-align: center;
          color: #777;
          background-color: #f9f9f9;
          border-radius: 8px;
        }
        
        .staff-edit-form {
          display: flex;
          gap: 24px;
          margin-top: 16px;
        }
        
        .staff-photo-section {
          flex: 1;
          max-width: 250px;
        }
        
        .staff-info-section {
          flex: 2;
        }
        
        .form-row {
          display: flex;
          gap: 16px;
          margin-bottom: 16px;
        }
        
        .form-row .form-group {
          flex: 1;
        }
        
        .form-group {
          margin-bottom: 16px;
        }
        
        .form-group label {
          display: block;
          margin-bottom: 8px;
          font-weight: 500;
          color: #333;
        }
        
        .photo-guidelines {
          margin-top: 8px;
          font-size: 12px;
          color: #666;
          line-height: 1.5;
        }
        
        .form-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          margin-top: 24px;
        }
        
        .form-actions-left {
          display: flex;
          gap: 8px;
        }
        
        .form-actions-right {
          display: flex;
          gap: 8px;
        }
        
        @media (max-width: 992px) {
          .staff-editor-layout {
            flex-direction: column;
          }
          
          .staff-list-panel {
            max-width: 100%;
            border-right: none;
            border-bottom: 1px solid #eaeaea;
            padding-right: 0;
            padding-bottom: 24px;
            margin-bottom: 24px;
          }
          
          .staff-edit-form {
            flex-direction: column;
          }
          
          .staff-photo-section {
            max-width: 100%;
            margin-bottom: 24px;
          }
        }
      `}</style>
    </Card>
  );
}