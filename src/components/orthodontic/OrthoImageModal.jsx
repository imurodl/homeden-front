import React from 'react';
import { Dialog } from "@progress/kendo-react-dialogs";
import { Button } from "@progress/kendo-react-buttons";
import { Checkup3DrawBoard } from 'components/report3/Checkup3DrawBoard';

const OrthoImageModal = ({ 
  isOpen, 
  onClose, 
  imageType, 
  imageSrc, 
  imageAlt, 
  checkupData,
  showAIResults 
}) => {
  if (!isOpen) return null;

  // 스타일 정의
  const styles = {
    modalContent: {
      padding: '16px',
      backgroundColor: '#f8f9fa',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    },
    imageTitle: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#1f2937',
      marginBottom: '12px',
      textAlign: 'center'
    },
    imageContainer: {
      flex: 1,
      backgroundColor: '#ffffff',
      borderRadius: '8px',
      padding: '12px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden'
    },
    regularImage: {
      maxWidth: '100%',
      maxHeight: '100%',
      objectFit: 'contain',
      borderRadius: '4px'
    },
    closeButtonContainer: {
      display: 'flex',
      justifyContent: 'center',
      marginTop: '12px'
    },
    closeButton: {
      padding: '8px 20px',
      fontSize: '14px',
      fontWeight: '500'
    }
  };

  // AI 체크업 이미지 표시 (maxilla, mandible)
  const renderAICheckupImage = () => {
    // Parse checkupResult if it's a string
    let checkupResult = checkupData?.checkupResult;
    if (typeof checkupResult === 'string') {
      try {
        checkupResult = JSON.parse(checkupResult);
      } catch (e) {
        console.error('Error parsing checkupResult:', e);
        checkupResult = null;
      }
    }

    const checkupDataForType = checkupResult?.[imageType] || {};

    return (
      <div style={{ width: '100%', height: '100%', position: 'relative' }}>
        <Checkup3DrawBoard 
          boardId={`modal-${imageType}`}
          panes={[{}, { size: '0px', collapsible: false, resizable: false }]}
          panelOrientation={"vertical"} 
          drawEditMode={false}
          imageListEditMode={false} 
          showZoomEnable={false}
          images={[{
            path: imageSrc,
            file_url: imageSrc,
            filename: imageType,
            drawInfo: checkupDataForType
          }]}
          boardWidth={"100%"} 
          boardHeight={"100%"}
          imageSizeHeightBase={true}
          drawDataMode={true}
          pageType="orthodontic_modal"
          isShowFileName={false}
        />
      </div>
    );
  };

  // 일반 이미지 표시
  const renderRegularImage = () => {
    return (
      <img 
        src={imageSrc} 
        alt={imageAlt}
        style={styles.regularImage}
      />
    );
  };

  return (
    <Dialog
      onClose={onClose}
      width={1000}
      height={750}
      style={{ overflow: 'hidden' }}
    >
      <div style={styles.modalContent}>
        <h2 style={styles.imageTitle}>{imageAlt}</h2>
        
        <div style={styles.imageContainer}>
          {showAIResults ? renderAICheckupImage() : renderRegularImage()}
        </div>

        <div style={styles.closeButtonContainer}>
          <Button
            onClick={onClose}
            themeColor="primary"
            style={styles.closeButton}
          >
            닫기
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

export default OrthoImageModal;