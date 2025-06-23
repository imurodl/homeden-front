/**
 * FinalPriceEditor
 *-------------------------------------------------------------------------------------------
 * 최종 가격 편집 컴포넌트
 * ConsultantEditPanel에서 분리된 컴포넌트
 *-------------------------------------------------------------------------------------------
 */
import React from "react";
import { Button } from "@progress/kendo-react-buttons";
import { NumericTextBox } from "@progress/kendo-react-inputs";
import { convertKoreanPrice } from "libs";

export const FinalPriceEditor = (props) => {
  const {
    togglePriceEdit,
    isEditPrice,
    data,
    changePrice,
    handleKeyDown,
    selectedTotalPrice,
  } = props;

  // 선택합계가 0인 경우에는 최종가격이 0이어도 필수입력으로 표시하지 않음
  const isRequiredPrice =
    selectedTotalPrice > 0 &&
    (data?.treatment_plan_final_price === 0 ||
      !data?.treatment_plan_final_price);

  return (
    <>
      <div className="d-flex align-items-center">
        <span
          className="text-right text-primary"
          style={{ fontWeight: "bold" }}
        >
          {" "}
          최종가격(필수입력){" "}
        </span>
        <Button
          className="ml-2"
          size={"small"}
          themeColor={"primary"}
          fillMode={"outline"}
          onClick={togglePriceEdit}
        >
          {isEditPrice ? "결정" : "수정"}
        </Button>
      </div>
      <div className="d-flex align-items-center">
        {isEditPrice ? (
          <NumericTextBox
            min={0}
            step={100000}
            format="n0"
            value={data?.treatment_plan_final_price ?? 0}
            width={250}
            onChange={changePrice}
            onKeyDown={handleKeyDown}
            className={`final-price-input ${
              isRequiredPrice ? "price-input-required" : ""
            }`}
          />
        ) : (
          <span
            className={`pr-4 text-right text-primary ${
              isRequiredPrice ? "price-value-required" : ""
            }`}
            style={{ fontWeight: "bold" }}
          >
            {convertKoreanPrice(data?.treatment_plan_final_price ?? 0)}
          </span>
        )}
      </div>
    </>
  );
};