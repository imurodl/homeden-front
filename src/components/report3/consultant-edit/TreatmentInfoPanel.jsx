/**
 * TreatmentInfoPanel
 *-------------------------------------------------------------------------------------------
 * 치료 정보 표시 패널 (합계, 할인, 최종가격)
 * ConsultantEditPanel에서 분리된 컴포넌트
 *-------------------------------------------------------------------------------------------
 */
import React from "react";
import { Button } from "@progress/kendo-react-buttons";
import { TextArea, NumericTextBox } from "@progress/kendo-react-inputs";
import { convertKoreanPrice } from "libs";
import { FinalPriceEditor } from "./FinalPriceEditor";

export const TreatmentInfoPanel = React.memo((props) => {
  const {
    selectedTotalPrice,
    data,
    isEditPrice,
    togglePriceEdit,
    changePrice,
    handleKeyDown,
    changeMemo,
    finalPriceError
  } = props;

  return (
    <div className="treatment-info-panel">
      {/* 합계 정보 */}
      <div className="price-summary">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <span style={{ color: '#6b7280', fontSize: '14px' }}>선택합계</span>
          <span style={{ fontWeight: 600, fontSize: '16px', color: '#374151' }}>
            {convertKoreanPrice(selectedTotalPrice)}
          </span>
        </div>
        
        {/* 할인액 표시 */}
        {selectedTotalPrice > 0 && data?.treatment_plan_final_price < selectedTotalPrice && (
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span style={{ color: '#dc2626', fontSize: '14px' }}>할인액</span>
            <span style={{ fontWeight: 600, fontSize: '16px', color: '#dc2626' }}>
              -{convertKoreanPrice(selectedTotalPrice - (data?.treatment_plan_final_price || 0))}
            </span>
          </div>
        )}
      </div>

      {/* 최종가격 편집 */}
      <div className="final-price-section mt-3 pt-3" style={{ borderTop: '1px solid #e5e7eb' }}>
        <FinalPriceEditor
          togglePriceEdit={togglePriceEdit}
          isEditPrice={isEditPrice}
          data={data}
          changePrice={changePrice}
          handleKeyDown={handleKeyDown}
          selectedTotalPrice={selectedTotalPrice}
        />
        {finalPriceError && (
          <div className="text-danger mt-2" style={{ fontSize: '13px' }}>
            {finalPriceError}
          </div>
        )}
      </div>

      {/* 메모 입력 */}
      <div className="memo-section mt-3">
        <label style={{ 
          fontSize: '14px', 
          fontWeight: 500, 
          color: '#374151',
          marginBottom: '8px',
          display: 'block'
        }}>
          상담 메모
        </label>
        <TextArea
          rows={3}
          placeholder="환자에게 전달할 내용을 입력하세요"
          value={data?.consultant_memo || ""}
          onChange={changeMemo}
          style={{ 
            width: '100%',
            fontSize: '14px',
            borderRadius: '6px',
            border: '1px solid #e5e7eb'
          }}
        />
      </div>
    </div>
  );
});