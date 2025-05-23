import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardBody } from "@progress/kendo-react-layout";
import { Button } from "@progress/kendo-react-buttons";
import { Input, TextArea } from "@progress/kendo-react-inputs";
import { ImageUpload } from 'components/common/ImageUpload';

export const FacilityInfoEditor = ({ data, onUpdate }) => {
  const initialFacilities = data?.facilities || [];
  const [facilities, setFacilities] = useState(initialFacilities);
  const [currentFacility, setCurrentFacility] = useState(null);
  
  const handleAddFacility = () => {
    const newFacility = {
      id: Date.now(),
      name: "",
      description: "",
      images: []
    };
    
    setFacilities([...facilities, newFacility]);
    setCurrentFacility(newFacility);
  };
  
  const handleEditFacility = (facility) => {
    setCurrentFacility({...facility});
  };
  
  const handleRemoveFacility = (facilityId) => {
    setFacilities(facilities.filter(f => f.id !== facilityId));
    if (currentFacility && currentFacility.id === facilityId) {
      setCurrentFacility(null);
    }
  };
  
  const handleFieldChange = (field, value) => {
    setCurrentFacility({
      ...currentFacility,
      [field]: value
    });
  };
  
  const handleImagesUpdate = (images) => {
    handleFieldChange('images', images);
  };
  
  const handleSave = () => {
    const updatedList = facilities.map(facility => 
      facility.id === currentFacility.id ? currentFacility : facility
    );
    setFacilities(updatedList);
    
    if (onUpdate) {
      onUpdate(updatedList);
    }
  };

  return (
    <Card className="facility-info-editor">
      <CardHeader>
        <CardTitle>시설 안내 관리</CardTitle>
      </CardHeader>
      <CardBody>
        <div className="facility-editor-layout">
          <div className="facility-list-panel">
            <div className="facility-list-header">
              <h4>시설 목록</h4>
              <Button look="outline" onClick={handleAddFacility}>새 시설 추가</Button>
            </div>
            <div className="facility-list">
              {facilities.map(facility => (
                <div 
                  key={facility.id} 
                  className={`facility-list-item ${currentFacility && currentFacility.id === facility.id ? 'active' : ''}`}
                  onClick={() => handleEditFacility(facility)}
                >
                  <div className="facility-item-name">{facility.name || '이름 미입력'}</div>
                  <Button 
                    look="flat" 
                    icon="trash"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveFacility(facility.id);
                    }}
                  />
                </div>
              ))}
              
              {facilities.length === 0 && (
                <div className="no-facility-message">
                  등록된 시설이 없습니다. 새 시설을 추가해주세요.
                </div>
              )}
            </div>
          </div>
          
          {currentFacility && (
            <div className="facility-edit-panel">
              <h4>시설 정보 편집</h4>
              
              <div className="facility-edit-form">
                <div className="form-group">
                  <label>시설명</label>
                  <Input 
                    value={currentFacility.name} 
                    onChange={e => handleFieldChange('name', e.value)} 
                    placeholder="예: 수술실, 대기실, 진료실 등"
                  />
                </div>
                
                <div className="form-group">
                  <label>시설 설명</label>
                  <TextArea 
                    value={currentFacility.description} 
                    onChange={e => handleFieldChange('description', e.value)} 
                    rows={4}
                    placeholder="시설에 대한 상세 설명을 입력하세요"
                  />
                </div>
                
                <div className="form-group">
                  <label>시설 이미지</label>
                  <ImageUpload 
                    images={currentFacility.images} 
                    onUpdate={handleImagesUpdate}
                    maxImages={3} 
                  />
                  <div className="image-guidelines">
                    최대 3장까지 등록 가능합니다. 고화질 이미지를 권장합니다.
                  </div>
                </div>
                
                <div className="form-actions">
                  <Button look="outline" onClick={() => setCurrentFacility(null)}>취소</Button>
                  <Button themeColor="primary" onClick={handleSave}>저장</Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardBody>
      
      <style>{`
        .facility-info-editor {
          margin-bottom: 24px;
        }
        
        .facility-editor-layout {
          display: flex;
          gap: 24px;
        }
        
        .facility-list-panel {
          flex: 1;
          max-width: 250px;
          border-right: 1px solid #eaeaea;
          padding-right: 24px;
        }
        
        .facility-edit-panel {
          flex: 3;
        }
        
        .facility-list-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }
        
        .facility-list-header h4 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
        }
        
        .facility-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          max-height: 500px;
          overflow-y: auto;
        }
        
        .facility-list-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          border-radius: 8px;
          background-color: #f8faff;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .facility-list-item:hover {
          background-color: #eef2ff;
        }
        
        .facility-list-item.active {
          background-color: #e0e7ff;
          border-left: 3px solid #4263eb;
        }
        
        .facility-item-name {
          font-weight: 500;
        }
        
        .no-facility-message {
          padding: 24px 16px;
          text-align: center;
          color: #777;
          background-color: #f9f9f9;
          border-radius: 8px;
        }
        
        .form-group {
          margin-bottom: 20px;
        }
        
        .form-group label {
          display: block;
          margin-bottom: 8px;
          font-weight: 500;
          color: #333;
        }
        
        .image-guidelines {
          margin-top: 8px;
          font-size: 13px;
          color: #666;
        }
        
        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
          margin-top: 24px;
        }
        
        @media (max-width: 992px) {
          .facility-editor-layout {
            flex-direction: column;
          }
          
          .facility-list-panel {
            max-width: 100%;
            border-right: none;
            border-bottom: 1px solid #eaeaea;
            padding-right: 0;
            padding-bottom: 24px;
            margin-bottom: 24px;
          }
        }
      `}</style>
    </Card>
  );
} 