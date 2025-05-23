import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardBody } from "@progress/kendo-react-layout";
import { Button } from "@progress/kendo-react-buttons";
import { Input, TextArea } from "@progress/kendo-react-inputs";
import { DropDownList } from "@progress/kendo-react-dropdowns";
import { ImageUpload } from 'components/common/ImageUpload';

export const StaffProfileEditor = ({ data, onUpdate }) => {
  const initialStaff = data?.staff || [];
  const [staffList, setStaffList] = useState(initialStaff);
  const [currentStaff, setCurrentStaff] = useState(null);
  
  const positions = ["원장", "전문의", "일반의", "치위생사", "간호사", "코디네이터", "행정직원"];
  
  const handleAddStaff = () => {
    const newStaff = {
      id: Date.now(),
      name: "",
      position: "원장",
      specialties: "",
      education: "",
      experience: "",
      introduction: "",
      photo: null
    };
    
    setStaffList([...staffList, newStaff]);
    setCurrentStaff(newStaff);
  };
  
  const handleEditStaff = (staff) => {
    setCurrentStaff({...staff});
  };
  
  const handleRemoveStaff = (staffId) => {
    setStaffList(staffList.filter(s => s.id !== staffId));
    if (currentStaff && currentStaff.id === staffId) {
      setCurrentStaff(null);
    }
  };
  
  const handleFieldChange = (field, value) => {
    setCurrentStaff({
      ...currentStaff,
      [field]: value
    });
  };
  
  const handlePhotoUpdate = (images) => {
    if (images && images.length > 0) {
      handleFieldChange('photo', images[0]);
    } else {
      handleFieldChange('photo', null);
    }
  };
  
  const handleSave = () => {
    const updatedList = staffList.map(staff => 
      staff.id === currentStaff.id ? currentStaff : staff
    );
    setStaffList(updatedList);
    
    if (onUpdate) {
      onUpdate(updatedList);
    }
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
                  className={`staff-list-item ${currentStaff && currentStaff.id === staff.id ? 'active' : ''}`}
                  onClick={() => handleEditStaff(staff)}
                >
                  <div className="staff-item-info">
                    <div className="staff-item-name">{staff.name || '이름 미입력'}</div>
                    <div className="staff-item-position">{staff.position}</div>
                  </div>
                  <Button 
                    look="flat" 
                    icon="trash"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveStaff(staff.id);
                    }}
                  />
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
              <h4>의료진 정보 편집</h4>
              
              <div className="staff-edit-form">
                <div className="staff-photo-section">
                  <label>프로필 사진</label>
                  <ImageUpload 
                    images={currentStaff.photo ? [currentStaff.photo] : []} 
                    onUpdate={handlePhotoUpdate}
                    maxImages={1} 
                  />
                </div>
                
                <div className="staff-info-section">
                  <div className="form-row">
                    <div className="form-group">
                      <label>이름</label>
                      <Input 
                        value={currentStaff.name} 
                        onChange={e => handleFieldChange('name', e.value)} 
                      />
                    </div>
                    <div className="form-group">
                      <label>직책</label>
                      <DropDownList 
                        data={positions} 
                        value={currentStaff.position}
                        onChange={e => handleFieldChange('position', e.value)}
                      />
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label>전문 분야</label>
                    <Input 
                      value={currentStaff.specialties} 
                      onChange={e => handleFieldChange('specialties', e.value)} 
                      placeholder="예: 임플란트, 교정, 보철, 심미치료"
                    />
                  </div>
                  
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
                    <Button look="outline" onClick={() => setCurrentStaff(null)}>취소</Button>
                    <Button themeColor="primary" onClick={handleSave}>저장</Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardBody>
      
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
        }
        
        .staff-list-item:hover {
          background-color: #eef2ff;
        }
        
        .staff-list-item.active {
          background-color: #e0e7ff;
          border-left: 3px solid #4263eb;
        }
        
        .staff-item-name {
          font-weight: 500;
          margin-bottom: 4px;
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
        
        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
          margin-top: 24px;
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