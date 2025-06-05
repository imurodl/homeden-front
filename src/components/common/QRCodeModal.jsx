/**
 * QRCodeModal
 * 문진표 링크와 QR 코드를 표시하는 모달
 */
import React, { useState } from 'react';
import { Dialog } from '@progress/kendo-react-dialogs';
import { Button } from '@progress/kendo-react-buttons';
import { Input } from '@progress/kendo-react-inputs';
import QRCode from 'react-qr-code';

const QRCodeModal = ({ 
  isOpen, 
  onClose, 
  questionnaireLink, 
  hospitalName,
  patientName 
}) => {
  const [copySuccess, setCopySuccess] = useState(false);

  // 링크 복사 기능
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(questionnaireLink);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('링크 복사 실패:', err);
      // 폴백: 텍스트 선택
      const textArea = document.createElement('textarea');
      textArea.value = questionnaireLink;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }
  };

  // QR 코드 다운로드 기능
  const handleDownloadQR = () => {
    try {
      const svg = document.getElementById('qr-code-svg');
      if (!svg) {
        alert('QR 코드를 찾을 수 없습니다.');
        return;
      }

      // SVG의 크기 정보 가져오기
      const svgData = new XMLSerializer().serializeToString(svg);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      
      // Canvas 생성 및 설정
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        // 고화질을 위해 크기를 2배로 설정
        const size = 400;
        canvas.width = size;
        canvas.height = size;
        
        // 흰색 배경 추가
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, size, size);
        
        // QR 코드 그리기
        ctx.drawImage(img, 0, 0, size, size);
        
        // PNG로 변환하여 다운로드
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const downloadLink = document.createElement('a');
            downloadLink.download = `${hospitalName || '병원'}-문진표-QR코드.png`;
            downloadLink.href = url;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
            URL.revokeObjectURL(url);
          } else {
            alert('QR 코드 다운로드에 실패했습니다.');
          }
        }, 'image/png');
      };
      
      img.onerror = () => {
        // SVG 직접 다운로드로 폴백
        const url = URL.createObjectURL(svgBlob);
        const downloadLink = document.createElement('a');
        downloadLink.download = `${hospitalName || '병원'}-문진표-QR코드.svg`;
        downloadLink.href = url;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        URL.revokeObjectURL(url);
      };
      
      // Base64로 변환하여 이미지 로드
      const svgUrl = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
      img.src = svgUrl;
      
    } catch (error) {
      console.error('QR 코드 다운로드 오류:', error);
      alert('QR 코드 다운로드 중 오류가 발생했습니다.');
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog
      title="문진표 링크 및 QR 코드"
      onClose={onClose}
      width={500}
    >
      <div style={{ padding: '20px' }}>
        {/* 환자 정보 */}
        {patientName && (
          <div style={{ 
            marginBottom: '20px', 
            padding: '12px', 
            backgroundColor: '#f8f9fa',
            borderRadius: '8px',
            borderLeft: '4px solid #FF5A5F'
          }}>
            <strong>환자:</strong> {patientName}
          </div>
        )}

        {/* 병원 정보 안내 */}
        {hospitalName && !patientName && (
          <div style={{ 
            marginBottom: '20px', 
            padding: '12px', 
            backgroundColor: '#e8f4fd',
            borderRadius: '8px',
            borderLeft: '4px solid #1976d2'
          }}>
            <strong>{hospitalName}</strong> 문진표 링크
            <div style={{ fontSize: '14px', color: '#666', marginTop: '4px' }}>
              이 링크를 환자에게 공유하여 문진표 작성을 요청하세요
            </div>
          </div>
        )}

        {/* QR 코드 */}
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center',
          marginBottom: '24px'
        }}>
          <h4 style={{ marginBottom: '16px', color: '#333' }}>
            QR 코드로 간편하게
          </h4>
          <div style={{ 
            background: 'white', 
            padding: '16px', 
            borderRadius: '12px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
          }}>
            <QRCode
              id="qr-code-svg"
              value={questionnaireLink}
              size={200}
              level="M"
              includeMargin={true}
            />
          </div>
          <p style={{ 
            marginTop: '12px', 
            fontSize: '14px', 
            color: '#666',
            textAlign: 'center',
            lineHeight: '1.4'
          }}>
            환자에게 QR 코드를 스캔하도록 안내해주세요
          </p>
        </div>

        {/* 링크 복사 섹션 */}
        <div style={{ marginBottom: '20px' }}>
          <h4 style={{ marginBottom: '12px', color: '#333' }}>
            링크 직접 전송
          </h4>
          <div style={{ display: 'flex', gap: '8px' }}>
            <Input
              value={questionnaireLink}
              readOnly
              style={{ flex: 1 }}
            />
            <Button
              icon={copySuccess ? "check" : "copy"}
              themeColor={copySuccess ? "success" : "primary"}
              onClick={handleCopyLink}
              title="링크 복사"
            >
              {copySuccess ? '복사됨!' : '복사'}
            </Button>
          </div>
        </div>

        {/* 사용 안내 */}
        <div style={{ 
          backgroundColor: '#e8f4fd',
          padding: '16px',
          borderRadius: '8px',
          marginBottom: '20px'
        }}>
          <h5 style={{ color: '#1976d2', marginBottom: '8px' }}>
            📱 사용 방법
          </h5>
          <ul style={{ 
            margin: 0, 
            paddingLeft: '20px',
            fontSize: '14px',
            color: '#555',
            lineHeight: '1.5'
          }}>
            <li>환자에게 QR 코드 스캔 또는 링크 전송</li>
            <li>환자가 모바일에서 문진표 작성</li>
            <li>작성 완료 후 자동으로 시스템에 등록</li>
            <li>실시간으로 환자 상태 확인 가능</li>
          </ul>
        </div>
      </div>

      {/* 액션 버튼 */}
      <div className="k-dialog-actions">
        <Button onClick={handleDownloadQR} icon="download">
          QR 코드 다운로드
        </Button>
        <Button 
          onClick={() => {
            alert('브라우저에서 QR 코드 영역을 우클릭하여 "이미지를 다른 이름으로 저장"을 선택하거나, 스크린샷을 이용해보세요.');
          }}
          icon="help"
          themeColor="secondary"
        >
          도움말
        </Button>
        <Button themeColor="primary" onClick={onClose}>
          확인
        </Button>
      </div>
    </Dialog>
  );
};

export default QRCodeModal; 