import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardBody } from "@progress/kendo-react-layout";
import { Button } from "@progress/kendo-react-buttons";
import { Input, TextArea } from "@progress/kendo-react-inputs";

export const LocationMapEditor = ({ data, onUpdate }) => {
  const defaultLocation = {
    address: "",
    directions: "",
    parking: "",
    transportation: {
      subway: "",
      bus: ""
    }
  };
  
  const [location, setLocation] = useState(data?.location || defaultLocation);
  
  const handleChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setLocation({
        ...location,
        [parent]: {
          ...location[parent],
          [child]: value
        }
      });
    } else {
      setLocation({
        ...location,
        [field]: value
      });
    }
  };
  
  const handleSave = () => {
    if (onUpdate) {
      onUpdate(location);
    }
  };
  
  return (
    <Card className="location-map-editor">
      <CardHeader>
        <CardTitle>위치 및 교통 정보 관리</CardTitle>
      </CardHeader>
      <CardBody>
        <div className="location-content">          
          {/* 1. 주소 */}
          <div className="section-container">
            <h3 className="section-title">주소</h3>
            <div className="form-group">
              <Input 
                className="wide-input"
                value={location.address} 
                onChange={e => handleChange('address', e.value)} 
                placeholder="정확한 주소를 입력하세요"
              />
            </div>
          </div>
          
          {/* 2. 찾아오시는 길 */}
          <div className="section-container">
            <h3 className="section-title">찾아오시는 길 상세 안내</h3>
            <div className="form-group">
              <TextArea 
                className="wide-textarea"
                value={location.directions} 
                onChange={e => handleChange('directions', e.value)} 
                rows={5}
                placeholder="주요 랜드마크나 찾기 쉬운 길 안내를 작성하세요"
              />
            </div>
          </div>
          
          {/* 3. 주차/버스/지하철 병렬 배치 */}
          <div className="three-columns-container">
            <div className="section-container column-section">
              <h3 className="section-title">주차 안내</h3>
              <div className="form-group">
                <TextArea 
                  className="wide-textarea"
                  value={location.parking} 
                  onChange={e => handleChange('parking', e.value)} 
                  rows={6}
                  placeholder="주차장 위치, 주차비, 운영 시간 등의 정보를 작성하세요"
                />
              </div>
            </div>
            
            <div className="section-container column-section">
              <h3 className="section-title">버스 안내</h3>
              <div className="form-group">
                <TextArea 
                  className="wide-textarea"
                  value={location.transportation.bus} 
                  onChange={e => handleChange('transportation.bus', e.value)} 
                  rows={6}
                  placeholder="주변 버스 정류장 및 노선 정보를 작성하세요"
                />
              </div>
            </div>
            
            <div className="section-container column-section">
              <h3 className="section-title">지하철 안내</h3>
              <div className="form-group">
                <TextArea 
                  className="wide-textarea"
                  value={location.transportation.subway} 
                  onChange={e => handleChange('transportation.subway', e.value)} 
                  rows={6}
                  placeholder="가까운 지하철역과 출구 안내를 작성하세요"
                />
              </div>
            </div>
          </div>
        </div>
        
        <div className="form-actions">
          <Button themeColor="primary" fillMode="solid" onClick={handleSave} className="save-button">저장</Button>
        </div>
      </CardBody>
      
      <style>{`
        .location-map-editor {
          margin-bottom: 24px;
          width: 100%;
        }
        
        .location-content {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 15px;
        }
        
        .section-container {
          background-color: #fff;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
          transition: all 0.3s ease;
          width: 100%;
        }
        
        .section-container:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        
        .section-title {
          font-size: 17px;
          font-weight: 600;
          color: #1976d2;
          margin-bottom: 16px;
          position: relative;
          padding-left: 12px;
          border-bottom: 1px solid #e6effd;
          padding-bottom: 10px;
        }
        
        .section-title:before {
          content: '';
          position: absolute;
          left: 0;
          top: 4px;
          height: calc(100% - 14px);
          width: 4px;
          background: linear-gradient(to bottom, #1976d2, #64b5f6);
          border-radius: 4px;
        }
        
        .form-row {
          display: flex;
          gap: 16px;
          width: 100%;
        }
        
        .form-row .form-group {
          flex: 1;
        }
        
        .form-group {
          margin-bottom: 20px;
          width: 100%;
        }
        
        .form-group label {
          display: block;
          margin-bottom: 10px;
          font-weight: 600;
          color: #333;
          font-size: 15px;
        }
        
        .wide-input {
          width: 100%;
          font-size: 15px;
          padding: 12px;
        }
        
        .wide-textarea {
          width: 100%;
          font-size: 15px;
          min-height: 120px;
          padding: 12px;
          line-height: 1.6;
        }
        
        .k-textarea {
          width: 100%;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        }
        
        .k-input {
          width: 100%;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        }
        
        .three-columns-container {
          display: flex;
          gap: 10px;
          width: 100%;
        }
        
        .column-section {
          flex: 1;
        }
        
        .form-actions {
          display: flex;
          justify-content: flex-end;
          margin-top: 30px;
        }
        
        .save-button {
          padding: 10px 24px;
          font-size: 15px;
        }
        
        /* 입력 필드 포커스 스타일 개선 */
        .k-input:focus, .k-textarea:focus {
          border-color: #1976d2;
          box-shadow: 0 0 0 3px rgba(25, 118, 210, 0.15);
        }
        
        /* 반응형 스타일 */
        @media (max-width: 992px) {
          .three-columns-container {
            flex-direction: column;
          }
          
          .column-section {
            width: 100%;
          }
        }
      `}</style>
    </Card>
  );
} 