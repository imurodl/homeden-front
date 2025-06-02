/**
 * ImageUpload
 *-------------------------------------------------------------------------------------------
 * 이미지 업로드 컴포넌트
 * 
 *-------------------------------------------------------------------------------------------
 */
import React, { useState, useRef } from 'react';
import { Button } from '@progress/kendo-react-buttons';
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
} from "@progress/kendo-react-layout";

export const ImageUpload = ({ title, images = [], onUpdate, maxImages = 10 }) => {
  const [selectedImages, setSelectedImages] = useState(images);
  const [previewImages, setPreviewImages] = useState(images.map(img => img.url || img));
  const [isDragging, setIsDragging] = useState(false);
  const uploadRef = useRef(null);
  const dropZoneRef = useRef(null);

  /* images prop이 변경될 때 상태 업데이트 */
  React.useEffect(() => {
    console.log('[ImageUpload] images prop 변경됨:', images);
    setSelectedImages(images);
    setPreviewImages(images.map(img => {
      console.log('[ImageUpload] 이미지 객체:', img);
      return img.url || img;
    }));
  }, [images]);

  const processFiles = (files) => {
    const newPreviewUrls = [];
    const newImageData = [];
    
    // 최대 이미지 개수를 초과하지 않도록 제한
    const totalImages = selectedImages.length + files.length;
    const toProcess = files.slice(0, Math.max(0, maxImages - selectedImages.length));
    
    toProcess.forEach(file => {
      const previewUrl = URL.createObjectURL(file);
      newPreviewUrls.push(previewUrl);
      
      newImageData.push({
        file: file,
        name: file.name,
        url: previewUrl,
        size: file.size,
        type: file.type
      });
    });
    
    setPreviewImages([...previewImages, ...newPreviewUrls]);
    setSelectedImages([...selectedImages, ...newImageData]);
    
    // 업로드 경고
    if (totalImages > maxImages) {
      alert(`최대 ${maxImages}개의 이미지만 업로드 가능합니다.`);
    }
    
    // 변경사항 부모 컴포넌트에 전달
    if (onUpdate && newImageData.length > 0) {
      onUpdate([...selectedImages, ...newImageData]);
    }
  };

  const handleRemoveImage = (index) => {
    const newPreviewImages = [...previewImages];
    const newSelectedImages = [...selectedImages];
    
    // 이미지 및 프리뷰 제거
    newPreviewImages.splice(index, 1);
    newSelectedImages.splice(index, 1);
    
    setPreviewImages(newPreviewImages);
    setSelectedImages(newSelectedImages);
    
    // 변경사항 부모 컴포넌트에 전달
    if (onUpdate) {
      onUpdate(newSelectedImages);
    }
  };

  // 드래그 앤 드롭 이벤트 핸들러
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const files = [...e.dataTransfer.files];
    if (files.length > 0) {
      // 파일 형식 필터링
      const validFiles = files.filter(file => 
        /\.(jpg|jpeg|png|gif)$/i.test(file.name)
      );
      
      if (validFiles.length !== files.length) {
        alert('jpg, jpeg, png, gif 형식의 이미지만 업로드 가능합니다.');
      }
      
      if (validFiles.length > 0) {
        processFiles(validFiles);
      }
    }
  };

  // 파일 선택 버튼 클릭 핸들러
  const handleButtonClick = () => {
    if (uploadRef.current) {
      uploadRef.current.click();
    }
  };

  return (
    <Card className="my-4">
      <CardHeader style={{ backgroundColor: "var(--light) !important" }}>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardBody>
        <div className="d-flex flex-column">
          {/* 드래그 앤 드롭 영역 */}
          <div 
            ref={dropZoneRef}
            className={`drag-drop-zone ${isDragging ? 'dragging' : ''}`}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            style={{
              border: `2px dashed ${isDragging ? '#4299e1' : '#cbd5e0'}`,
              borderRadius: '8px',
              padding: '30px',
              textAlign: 'center',
              backgroundColor: isDragging ? 'rgba(66, 153, 225, 0.1)' : '#f7fafc',
              transition: 'all 0.2s ease',
              cursor: 'pointer',
              marginBottom: '20px',
              position: 'relative',
              minHeight: '200px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            <div style={{ marginBottom: '15px' }}>
              <img 
                src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 24 24' fill='none' stroke='%234299e1' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'%3E%3C/path%3E%3Cpolyline points='17 8 12 3 7 8'%3E%3C/polyline%3E%3Cline x1='12' y1='3' x2='12' y2='15'%3E%3C/line%3E%3C/svg%3E" 
                alt="Upload" 
                style={{ width: '80px', height: '80px' }}
              />
            </div>
            <h3 style={{ color: '#4a5568', fontSize: '1.25rem', marginBottom: '10px' }}>
              이미지를 여기에 드래그하세요
            </h3>
            <p style={{ color: '#718096', fontSize: '0.875rem', marginBottom: '20px' }}>
              또는 아래 버튼을 클릭하여 파일을 선택하세요
            </p>
            
            {/* 파일 선택 버튼 */}
            <Button
              themeColor="primary"
              onClick={handleButtonClick}
              style={{
                padding: '10px 20px',
                borderRadius: '8px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                transition: 'all 0.2s ease'
              }}
            >
              파일 선택
            </Button>
          </div>
          
          {/* 숨겨진 파일 입력 */}
          <input
            type="file"
            accept="image/*"
            multiple={maxImages > 1}
            onChange={(e) => {
              if (e.target.files.length > 0) {
                processFiles([...e.target.files]);
                e.target.value = ''; // 입력 초기화
              }
            }}
            style={{ display: 'none' }}
            ref={uploadRef}
          />
          
          {previewImages.length > 0 && (
            <div className="image-preview-container mt-3">
              <h5 className="mb-3">등록된 이미지 ({previewImages.length})</h5>
              <div className="d-flex flex-wrap">
                {previewImages.map((preview, index) => (
                  <div key={index} className="position-relative me-3 mb-3">
                    <img 
                      src={preview} 
                      alt={`Preview ${index + 1}`} 
                      className="preview-image"
                      style={{
                        width: '150px',
                        height: '150px',
                        objectFit: 'cover',
                        borderRadius: '4px',
                        border: '1px solid #e0e0e0'
                      }}
                    />
                    <Button 
                      icon="x" 
                      themeColor="error" 
                      size="small"
                      rounded="full"
                      className="position-absolute"
                      style={{
                        top: '5px',
                        right: '5px',
                        width: '24px',
                        height: '24px',
                        padding: '0'
                      }}
                      onClick={() => handleRemoveImage(index)}
                    />
                    <p className="image-name small text-center mt-1 text-truncate" style={{ maxWidth: '150px' }}>
                      {selectedImages[index]?.name || `이미지 ${index + 1}`}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardBody>
    </Card>
  );
}; 