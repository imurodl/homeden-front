/**
 * OrthodonticThumbnailList
 *-------------------------------------------------------------------------------------------
 * 교정일기 썸네일 리스트 - 부위별 고정 셀로 이미지 관리
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { StackLayout } from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { SvgIcon } from '@progress/kendo-react-common';
import { plusIcon, xIcon, chevronLeftIcon, chevronRightIcon } from '@progress/kendo-svg-icons';
import { ImageUploader } from 'components/common/ImageUploader';
import { ShowImageImg } from 'libs';

export const OrthodonticThumbnailList = React.memo((props) => {
  const {
    images,
    imagePath,
    editMode = true,
    imageWidth = "150px",
    imageHeight = "150px",
    onChangeImages,
    onChangeSelectImage,
    orientation = "horizontal"
  } = props;

  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [hoveredIndex, setHoveredIndex] = React.useState(null);
  const scrollContainerRef = React.useRef(null);
  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(false);

  // 스크롤 상태 체크
  React.useEffect(() => {
    const checkScrollable = () => {
      if (scrollContainerRef.current) {
        const container = scrollContainerRef.current;
        const scrollLeft = container.scrollLeft;
        const scrollWidth = container.scrollWidth;
        const clientWidth = container.clientWidth;
        
        setCanScrollLeft(scrollLeft > 5);
        setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 5);
      }
    };

    const container = scrollContainerRef.current;
    if (container) {
      checkScrollable();
      container.addEventListener('scroll', checkScrollable);
      window.addEventListener('resize', checkScrollable);
    }

    return () => {
      if (container) {
        container.removeEventListener('scroll', checkScrollable);
      }
      window.removeEventListener('resize', checkScrollable);
    };
  }, [images]);

  // 이미지 업로드 처리
  const handleImageUpload = (index, fileId) => {
    if (fileId && onChangeImages) {
      const updatedImages = [...images];
      updatedImages[index] = {
        ...updatedImages[index],
        file_id: fileId,
        image_type: 'notEmpty'
      };
      onChangeImages(updatedImages);
    }
  };

  // 이미지 삭제 처리
  const handleImageDelete = (index) => {
    if (onChangeImages) {
      const updatedImages = [...images];
      updatedImages[index] = {
        ...updatedImages[index],
        file_id: 0,
        file_url: '',
        image_type: 'empty'
      };
      onChangeImages(updatedImages);
    }
  };

  // 이미지 선택 처리
  const handleSelectImage = (image, index) => {
    setSelectedIndex(index);
    if (onChangeSelectImage) {
      onChangeSelectImage(image);
    }
  };

  // 스크롤 처리
  const handleScroll = (direction) => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const scrollAmount = 200;
      
      if (direction === 'left') {
        container.scrollLeft -= scrollAmount;
      } else {
        container.scrollLeft += scrollAmount;
      }
    }
  };

  return (
    <div className="orthodontic-thumbnail-container">
      <div 
        ref={scrollContainerRef}
        className="thumbnail-scroll-container"
        style={{
          display: 'flex',
          gap: '12px',
          padding: '12px',
          overflowX: 'auto',
          overflowY: 'hidden',
          scrollBehavior: 'smooth',
          WebkitOverflowScrolling: 'touch',
          msOverflowStyle: 'none',
          scrollbarWidth: 'none'
        }}
      >
        {images.map((image, index) => (
          <div
            key={index}
            className={`thumbnail-item ${selectedIndex === index ? 'selected' : ''}`}
            style={{
              minWidth: imageWidth,
              width: imageWidth,
              cursor: 'pointer',
              position: 'relative'
            }}
            onClick={() => handleSelectImage(image, index)}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <div 
              className="thumbnail-content"
              style={{
                width: imageWidth,
                height: imageHeight,
                borderRadius: '8px',
                overflow: 'hidden',
                border: selectedIndex === index ? '3px solid #3b82f6' : '1px solid #e5e7eb',
                backgroundColor: '#f9fafb',
                position: 'relative',
                transition: 'all 0.2s ease'
              }}
            >
              {image.image_type === 'empty' ? (
                // 빈 셀 - 업로드 버튼
                <div style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}>
                  <SvgIcon icon={plusIcon} size="large" style={{ color: '#9ca3af' }} />
                  <span style={{ 
                    fontSize: '13px', 
                    color: '#6b7280',
                    fontWeight: '500'
                  }}>
                    {image.position_label || '사진 추가'}
                  </span>
                  {editMode && (
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0
                    }}>
                      <ImageUploader 
                        data={image} 
                        width="100%" 
                        height="100%" 
                        prefix={imagePath} 
                        onChangeFileId={(fileId) => handleImageUpload(index, fileId)}
                        isResize={true}
                        resizeWidth={1500}
                        resizeHeight={1500}
                        resizeImageType={'PNG'}
                        resizeImageQuality={100}
                        resizeRotation={0}
                        resizeOutputType={'base64'}
                        style={{
                          width: '100%',
                          height: '100%',
                          opacity: 0,
                          cursor: 'pointer'
                        }}
                      />
                    </div>
                  )}
                </div>
              ) : (
                // 이미지가 있는 셀
                <>
                  <ShowImageImg 
                    isPopup={false}
                    value={image.file_url}
                    title={image.position_label || image.filename}
                    width={imageWidth}
                    height={imageHeight}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                  {editMode && hoveredIndex === index && (
                    <Button
                      className="delete-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleImageDelete(index);
                      }}
                      style={{
                        position: 'absolute',
                        top: '4px',
                        right: '4px',
                        minWidth: '24px',
                        width: '24px',
                        height: '24px',
                        padding: '0',
                        backgroundColor: 'rgba(239, 68, 68, 0.9)',
                        color: 'white',
                        borderRadius: '50%',
                        border: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                      }}
                    >
                      <SvgIcon icon={xIcon} size="small" />
                    </Button>
                  )}
                </>
              )}
            </div>
            
            {/* 부위 라벨 */}
            <div style={{
              marginTop: '6px',
              textAlign: 'center',
              fontSize: '13px',
              fontWeight: '500',
              color: selectedIndex === index ? '#3b82f6' : '#374151'
            }}>
              {image.position_label}
            </div>
          </div>
        ))}
      </div>

      {/* 좌우 스크롤 버튼 */}
      {canScrollLeft && (
        <Button
          className="scroll-button left"
          onClick={() => handleScroll('left')}
          style={{
            position: 'absolute',
            left: '8px',
            top: '50%',
            transform: 'translateY(-50%)',
            minWidth: '32px',
            width: '32px',
            height: '32px',
            padding: '0',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            border: '1px solid #e5e7eb',
            borderRadius: '50%',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            zIndex: 10
          }}
        >
          <SvgIcon icon={chevronLeftIcon} size="small" />
        </Button>
      )}
      
      {canScrollRight && (
        <Button
          className="scroll-button right"
          onClick={() => handleScroll('right')}
          style={{
            position: 'absolute',
            right: '8px',
            top: '50%',
            transform: 'translateY(-50%)',
            minWidth: '32px',
            width: '32px',
            height: '32px',
            padding: '0',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            border: '1px solid #e5e7eb',
            borderRadius: '50%',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            zIndex: 10
          }}
        >
          <SvgIcon icon={chevronRightIcon} size="small" />
        </Button>
      )}

      <style jsx>{`
        .orthodontic-thumbnail-container {
          position: relative;
          width: 100%;
          background-color: white;
          border-radius: 8px;
        }

        .thumbnail-scroll-container::-webkit-scrollbar {
          display: none;
        }

        .thumbnail-item {
          transition: transform 0.2s ease;
        }

        .thumbnail-item:hover {
          transform: translateY(-2px);
        }

        .thumbnail-item.selected {
          transform: translateY(-4px);
        }

        .thumbnail-content:hover {
          border-color: #3b82f6 !important;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
        }
      `}</style>
    </div>
  );
});