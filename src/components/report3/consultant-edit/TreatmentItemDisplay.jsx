/**
 * TreatmentItemDisplay
 *-------------------------------------------------------------------------------------------
 * 치료 계획 항목 표시 컴포넌트
 * ConsultantEditPanel에서 분리된 컴포넌트
 *-------------------------------------------------------------------------------------------
 */
import React from "react";
import { Button } from "@progress/kendo-react-buttons";
import { SvgIcon } from "@progress/kendo-react-common";
import { minusOutlineIcon } from "@progress/kendo-svg-icons";
import { Popup } from "@progress/kendo-react-popup";
import {
  ToothImage,
  TopBottomAreaImage,
  TotalAreaImage,
} from "components/report3/Checkup3Common";
import { ToothSelectionPopup } from "./ToothSelectionPopup";
import { TreatmentPlanItems } from "./TreatmentPlanItems";
import { convertKoreanPrice } from "libs";

export const TreatmentItemDisplay = React.memo((props) => {
  const {
    item,
    index,
    itemRef,
    popupShow,
    togglePopup,
    getTypeItems,
    getTypeItemSelectCount,
    treatmentPlanChange,
    deleteTreatmentPlan,
    ConsultantToothSelectPanel,
    ToothTopBottomSelectPanel,
    ToothTotalSelectPanel
  } = props;

  return (
    <div
      className="d-flex flex-row w-100 justify-content-between treatment-row"
      key={index}
    >
      <div
        className="d-flex flex-row align-items-center"
        style={{ height: "55px", flex: 1 }}
        ref={itemRef}
      >
        {/* 치료항목 이미지 표시 - 치식 선택용 */}
        <div
          className="tooth-image-container"
          style={{
            height: "55px",
            width: "130px",
            minWidth: "130px",
            flexShrink: 0,
            border:
              getTypeItemSelectCount(item) ===
              getTypeItems(item).length
                ? "1px solid #3b82f6"
                : getTypeItemSelectCount(item) === 0
                ? "1px solid #e5e7eb"
                : "1px solid #93bbfc",
            boxShadow:
              getTypeItemSelectCount(item) ===
              getTypeItems(item).length
                ? "0 2px 5px rgba(59,130,246,0.15)"
                : getTypeItemSelectCount(item) === 0
                ? "0 1px 3px rgba(0,0,0,0.05)"
                : "0 2px 4px rgba(59,130,246,0.08)",
            overflow: "hidden",
            backgroundColor:
              getTypeItemSelectCount(item) === 0
                ? "#ffffff"
                : getTypeItemSelectCount(item) ===
                  getTypeItems(item).length
                ? "#eff6ff"
                : "#f0f9ff",
            cursor: "pointer",
            borderRadius: "8px",
            transition: "all 0.2s ease",
          }}
          onClick={() => togglePopup(index, 'tooth')}
          title="클릭하여 치식 선택"
        >
          {item?.type === 0 ? (
            <ToothImage
              selItem={item}
              datas={getTypeItems(item)}
            />
          ) : item?.type === 1 ? (
            <TopBottomAreaImage
              selItem={item}
              datas={getTypeItems(item)}
            />
          ) : (
            <TotalAreaImage
              selItem={item}
              datas={getTypeItems(item)}
            />
          )}
        </div>

        {/* 치식 선택 팝업 표시 */}
        <ToothSelectionPopup
          anchor={itemRef.current}
          show={popupShow[index]?.tooth}
          item={item}
          data={getTypeItems(item)}
          onSave={(changeData) => treatmentPlanChange(item, changeData)}
          onClose={() => togglePopup(index, 'tooth')}
          ToothPanel={ConsultantToothSelectPanel}
          TopBottomPanel={ToothTopBottomSelectPanel}
          TotalPanel={ToothTotalSelectPanel}
        />

        {/* 옵션 선택 팝업 표시 */}
        <Popup
          anchor={itemRef.current}
          show={popupShow[index]?.option}
          popupClass={"popup-tooth-content"}
          animate={false}
        >
          <TreatmentPlanItems
            selItem={item}
            data={getTypeItems(item)}
            onSave={(changeData) => treatmentPlanChange(item, changeData)}
            onClose={() => togglePopup(index, 'option')}
          />
        </Popup>

        {/* 치료항목 정보 표시 */}
        <div
          className="treatment-item"
          style={{
            flex: 1,
            marginLeft: "4px",
            display: "flex",
            flexDirection: "column",
            gap: "2px",
          }}
        >
          <div
            className="d-flex align-items-center justify-content-between"
            style={{
              backgroundColor: "#f9fafb",
              padding: "6px 12px",
              borderRadius: "6px",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
            onClick={() => togglePopup(index, 'option')}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#f3f4f6";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#f9fafb";
            }}
          >
            <div className="d-flex align-items-center gap-2">
              <span
                style={{
                  fontWeight: 600,
                  fontSize: "15px",
                  color: "#111827",
                }}
              >
                {item.name}
              </span>
              <span
                style={{
                  fontSize: "13px",
                  color: "#6b7280",
                  backgroundColor: "#e5e7eb",
                  padding: "2px 8px",
                  borderRadius: "4px",
                }}
              >
                {getTypeItemSelectCount(item)} / {getTypeItems(item).length}
              </span>
            </div>
            <span
              style={{
                fontWeight: 500,
                fontSize: "14px",
                color: "#374151",
              }}
            >
              {convertKoreanPrice(
                getTypeItems(item).reduce(
                  (sum, item) => sum + (item.select ? item.price || 0 : 0),
                  0
                )
              )}
            </span>
          </div>
        </div>
      </div>

      {/* 삭제 버튼 */}
      <div
        className="d-flex align-items-center justify-content-center"
        style={{ width: "40px" }}
      >
        <Button
          fillMode="flat"
          icon="trash"
          onClick={() => deleteTreatmentPlan(item)}
          className="delete-button"
          style={{
            color: "#dc2626",
            padding: "4px",
            minWidth: "32px",
            height: "32px",
          }}
          title="치료항목 삭제"
        >
          <SvgIcon icon={minusOutlineIcon} size="medium" />
        </Button>
      </div>
    </div>
  );
});