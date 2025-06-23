/**
 * TreatmentPlanSection
 *-------------------------------------------------------------------------------------------
 * 치료 계획 섹션 컴포넌트
 * ConsultantEditPanel에서 분리된 컴포넌트
 *-------------------------------------------------------------------------------------------
 */
import React from "react";
import { Card, CardHeader, CardBody, CardFooter } from "@progress/kendo-react-layout";
import { DropDownList } from "@progress/kendo-react-dropdowns";
import { TreatmentItemDisplay } from "./TreatmentItemDisplay";
import { TreatmentInfoPanel } from "./TreatmentInfoPanel";
import { convertKoreanPrice } from "libs";

export const TreatmentPlanSection = React.memo((props) => {
  const {
    currentTreatmentItem,
    treatmentItemType,
    itemRefs,
    popupShow,
    togglePopup,
    getTypeItems,
    getTypeItemSelectCount,
    getDetectionCount,
    getTypeSelectPrice,
    treatmentPlanChange,
    deleteTreatmentPlan,
    addTreatmentPlan,
    selectedTotalPrice,
    checkup3Data,
    isEditPrice,
    togglePriceEdit,
    changePrice,
    handleKeyDown,
    changeMemo,
    setOpenTreatmentItemInfo,
    ConsultantToothSelectPanel,
    ToothTopBottomSelectPanel,
    ToothTotalSelectPanel,
    finalPriceError
  } = props;

  return (
    <Card
      className="treatment-plan-panel"
      style={{
        minWidth: "400px",
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        border: 'none'
      }}
    >
      <CardHeader
        className="panel-header p-3"
        style={{
          display: "flex",
          alignItems: "center",
          backgroundColor: "#f8f9fa",
          boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
          borderRadius: "8px 8px 0 0",
          height: "64px",
          overflow: "hidden",
          borderBottom: '1px solid #e5e7eb'
        }}
      >
        <div className="header-title-container">
          <h4 className="header-title" style={{ fontSize: '18px', fontWeight: '600', color: '#111827' }}>최종치료계획</h4>
          <div className="header-divider" style={{ backgroundColor: '#e5e7eb' }}></div>
          <div className="header-subtitle" style={{ fontSize: '14px', color: '#6b7280' }}>
            치료동의항목과 재료를 결정합니다
          </div>
        </div>
      </CardHeader>
      
      <CardBody
        className="d-flex flex-column treatment-plan-body p-1"
        style={{ flex: "none", overflowY: "auto" }}
      >
        {/* 치료항목 추가 */}
        <div className="add-treatment-container">
          <DropDownList
            data={currentTreatmentItem}
            textField="name"
            dataItemKey="code"
            value={null}
            label="+ 치료항목 추가"
            onChange={(e) => {
              if (e.target.value && e.target.value.code && !e.target.value.disabled) {
                addTreatmentPlan(e.target.value);
              }
            }}
            itemRender={(li, itemProps) => {
              const itemChildren = (
                <span style={{ 
                  opacity: itemProps.dataItem.disabled ? 0.5 : 1,
                  textDecoration: itemProps.dataItem.disabled ? 'line-through' : 'none'
                }}>
                  {itemProps.dataItem.name}
                </span>
              );
              return React.cloneElement(li, li.props, itemChildren);
            }}
            style={{ width: "100%" }}
            className="add-treatment-dropdown"
          />
        </div>

        {/* 치료항목 표시 */}
        <div className="treatment-item-list">
          {treatmentItemType.map((item, index) => {
            if (!itemRefs.current[index]) {
              itemRefs.current[index] = React.createRef();
            }
            return (
              <TreatmentItemDisplay
                key={index}
                item={item}
                index={index}
                itemRef={itemRefs.current[index]}
                popupShow={popupShow}
                togglePopup={togglePopup}
                getTypeItems={getTypeItems}
                getTypeItemSelectCount={getTypeItemSelectCount}
                getDetectionCount={getDetectionCount}
                getTypeSelectPrice={getTypeSelectPrice}
                treatmentPlanChange={treatmentPlanChange}
                deleteTreatmentPlan={deleteTreatmentPlan}
                setOpenTreatmentItemInfo={setOpenTreatmentItemInfo}
                ConsultantToothSelectPanel={ConsultantToothSelectPanel}
                ToothTopBottomSelectPanel={ToothTopBottomSelectPanel}
                ToothTotalSelectPanel={ToothTotalSelectPanel}
                checkup3Data={checkup3Data}
              />
            );
          })}
        </div>
      </CardBody>
      
      <CardFooter
        className="p-2 price-summary"
        style={{
          borderTop: "1px solid #e5e7eb",
        }}
      >
        <TreatmentInfoPanel
          selectedTotalPrice={selectedTotalPrice}
          data={checkup3Data}
          isEditPrice={isEditPrice}
          togglePriceEdit={togglePriceEdit}
          changePrice={changePrice}
          handleKeyDown={handleKeyDown}
          changeMemo={changeMemo}
          finalPriceError={finalPriceError}
        />
      </CardFooter>
    </Card>
  );
});