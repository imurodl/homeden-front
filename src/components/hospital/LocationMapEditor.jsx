import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardBody } from "@progress/kendo-react-layout";
import { Button } from "@progress/kendo-react-buttons";
import { TextArea } from "@progress/kendo-react-inputs";

export const LocationMapEditor = ({ data, onUpdate }) => {
  const [locationData, setLocationData] = useState({
    directions: data?.location?.directions || ""
  });
  
  useEffect(() => {
    console.log('[LocationMapEditor] data prop 변경됨:', data);
    setLocationData({
      directions: data?.location?.directions || ""
    });
  }, [data]);
  
  const handleChange = (field, value) => {
    setLocationData({
      ...locationData,
      [field]: value
    });
  };
  
  const handleSave = () => {
    if (onUpdate) {
      onUpdate(locationData);
    }
  };

  return (
    <Card className="location-map-editor">
      <CardHeader>
        <CardTitle>위치 및 교통 정보 관리</CardTitle>
      </CardHeader>
      <CardBody>
        <div className="location-form">
          <div className="form-group">
            <label className="form-label">찾아오시는 길 상세 안내</label>
            <TextArea
              value={locationData.directions}
              onChange={e => handleChange('directions', e.value)}
              rows={12}
              placeholder="찾아오시는 길에 대한 상세한 안내를 입력해주세요."
              className="form-control"
            />
          </div>
        </div>
        
        <div className="location-actions">
          <Button themeColor="primary" onClick={handleSave} className="save-button">저장</Button>
        </div>
      </CardBody>
      
      <style>{`
        .location-map-editor {
          margin-bottom: 24px;
          width: 100%;
        }
        
        .location-form {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        
        .form-label {
          font-weight: 500;
          color: #333;
          font-size: 14px;
        }
        
        .form-control {
          width: 100%;
          border-radius: 8px;
          border: 1px solid #e0e7ff;
          padding: 16px;
          font-size: 15px;
          line-height: 1.6;
          min-height: 300px;
          transition: all 0.2s ease;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        }
        
        .form-control:hover {
          border-color: #adb5bd;
        }
        
        .form-control:focus {
          border-color: #1976d2;
          box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.2);
          outline: none;
        }
        
        .location-actions {
          margin-top: 24px;
          display: flex;
          justify-content: flex-end;
        }
        
        .save-button {
          padding: 8px 20px;
        }
      `}</style>
    </Card>
  );
}; 