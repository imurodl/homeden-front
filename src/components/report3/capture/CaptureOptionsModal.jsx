import React, { useState, useEffect } from 'react';
import { Dialog, DialogActionsBar } from '@progress/kendo-react-dialogs';
import { Button } from '@progress/kendo-react-buttons';
import { Checkbox } from '@progress/kendo-react-inputs';
import { Switch } from '@progress/kendo-react-inputs';
import { performCapture } from 'libs/utils/captureUtils';

export const CaptureOptionsModal = ({ visible, onClose, reportData, loginInfo, currentTabTitle, pageShowPrices }) => {
  const [selectedItems, setSelectedItems] = useState([]);
  const [showPrices, setShowPrices] = useState(true);
  const [isCapturing, setIsCapturing] = useState(false);
  const [pageHasPricesOn, setPageHasPricesOn] = useState(false);
  
  useEffect(() => {
    if (visible) {
      // 페이지의 가격 표시 상태 확인
      const priceToggleInput = document.querySelector('.price-toggle-switch input[type="checkbox"]');
      if (priceToggleInput) {
        const isChecked = priceToggleInput.checked;
        setPageHasPricesOn(isChecked);
      }
    }
  }, [visible]);
  
  // 모달이 닫힐 때 상태 초기화
  useEffect(() => {
    if (!visible) {
      setSelectedItems([]);
      setIsCapturing(false);
    }
  }, [visible]);
  
  // visible이 false일 때 null 반환
  if (!visible) {
    return null;
  }

  const captureOptions = [
    { id: 'fullContent', label: '전체 내용 (치료계획 + 수납일정 + 종료시기 + 검진이미지)', value: 'fullContent' },
    { id: 'treatmentPlan', label: '치료계획', value: 'treatmentPlan' },
    { id: 'checkupImage', label: '검진 이미지', value: 'checkupImage' },
    { id: 'currentTab', label: `현재 탭 (${currentTabTitle || '상담 내용'})`, value: 'currentTab' }
  ];

  const handleItemToggle = (itemId) => {
    setSelectedItems(prev => {
      // 이미 선택된 항목을 다시 클릭하면 선택 해제
      if (prev.includes(itemId)) {
        return prev.filter(id => id !== itemId);
      }
      
      // 전체 내용을 선택하는 경우
      if (itemId === 'fullContent') {
        // 다른 모든 선택을 해제하고 전체 내용만 선택
        return ['fullContent'];
      }
      
      // 전체 내용이 이미 선택되어 있는 경우
      if (prev.includes('fullContent')) {
        // 전체 내용을 해제하고 새로운 항목만 선택
        return [itemId];
      }
      
      // 일반적인 경우
      if (prev.length >= 3) {
        alert('최대 3개까지만 선택할 수 있습니다.');
        return prev;
      }
      return [...prev, itemId];
    });
  };
  
  const handleClose = () => {
    if (!isCapturing) {
      onClose();
    }
  };

  const handleCapture = async () => {
    if (selectedItems.length === 0) {
      alert('캡처할 항목을 최소 1개 이상 선택해주세요.');
      return;
    }

    setIsCapturing(true);

    try {
      const result = await performCapture({
        selectedItems,
        reportData,
        loginInfo,
        showPrices: (selectedItems.includes('treatmentPlan') || selectedItems.includes('fullContent')) ? showPrices : true
      });

      if (result.success) {
        alert('캡처가 완료되었습니다.');
        handleClose();
      } else {
        alert(`캡처 실패: ${result.error || '알 수 없는 오류'}`);
      }
    } catch (error) {
      console.error('캡처 오류:', error);
      alert('캡처 중 오류가 발생했습니다.');
    } finally {
      setIsCapturing(false);
    }
  };

  return (
    <Dialog
      title="페이지 캡처 옵션"
      onClose={handleClose}
      modal={true}
      width={500}
    >
      <div style={{ padding: '20px' }}>
        <div style={{ marginBottom: '20px' }}>
          <h4 style={{ marginBottom: '10px' }}>캡처할 항목 선택 (최대 3개)</h4>
          {captureOptions.map(option => (
            <div key={option.id} style={{ marginBottom: '10px' }}>
              <Checkbox
                label={option.label}
                checked={selectedItems.includes(option.value)}
                onChange={() => handleItemToggle(option.value)}
                disabled={isCapturing}
              />
            </div>
          ))}
        </div>

        {(selectedItems.includes('treatmentPlan') || selectedItems.includes('fullContent')) && (
          <div style={{ 
            marginTop: '20px', 
            padding: '15px', 
            backgroundColor: pageHasPricesOn ? '#f8f9fa' : '#fee2e2',
            borderRadius: '5px',
            border: `1px solid ${pageHasPricesOn ? '#e9ecef' : '#fecaca'}`
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{
                color: pageHasPricesOn ? '#000' : '#dc2626'
              }}>
                치료계획 가격 표시
                {!pageHasPricesOn && ' (현재 페이지에서 가격이 숨겨져 있음)'}
              </span>
              <Switch
                checked={showPrices}
                onChange={(e) => setShowPrices(e.value)}
                disabled={isCapturing || !pageHasPricesOn}
              />
            </div>
            {!pageHasPricesOn && (
              <div style={{
                marginTop: '10px',
                fontSize: '13px',
                color: '#dc2626'
              }}>
                ⚠️ 페이지에서 가격 표시가 꺼져 있어 가격을 캡처할 수 없습니다.
                <br />가격을 포함하려면 먼저 페이지에서 가격 표시를 켜주세요.
              </div>
            )}
          </div>
        )}

        <div style={{ 
          marginTop: '20px',
          padding: '10px',
          backgroundColor: '#e3f2fd',
          borderRadius: '5px',
          fontSize: '14px',
          color: '#1976d2'
        }}>
          <strong>안내:</strong> 캡처된 이미지는 환자명, 검진일, 담당의사, 상담자 정보가 포함됩니다.
        </div>
      </div>

      <DialogActionsBar>
        <Button 
          onClick={handleClose} 
          disabled={isCapturing}
        >
          취소
        </Button>
        <Button 
          themeColor="primary" 
          onClick={handleCapture}
          disabled={isCapturing || selectedItems.length === 0}
        >
          {isCapturing ? '캡처 중...' : '캡처하기'}
        </Button>
      </DialogActionsBar>
    </Dialog>
  );
};