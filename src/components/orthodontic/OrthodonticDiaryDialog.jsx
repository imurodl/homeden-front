/**
 * OrthodonticDiaryDialog
 *-------------------------------------------------------------------------------------------
 * 교정일기 생성/수정 다이얼로그
 *-------------------------------------------------------------------------------------------
 */
import React, { useState, useEffect } from "react";
import { Dialog } from "@progress/kendo-react-dialogs";
import { Card, CardBody, CardTitle } from "@progress/kendo-react-layout";
import { Button } from "@progress/kendo-react-buttons";
import { Input, TextArea } from "@progress/kendo-react-inputs";
import { DropDownList } from "@progress/kendo-react-dropdowns";

import { useSelectHospitalIdStore, useGet } from "libs";
import "styles/OrthodonticDiary.scss";

const OrthodonticDiaryDialog = ({
  isOpen,
  onClose,
  mode = "create",
  diaryData = null,
  onSave,
  isSaving = false,
}) => {
  const { selectHospitalId } = useSelectHospitalIdStore();

  // Fetch orthodontic treatment items for the current hospital
  const { data: treatmentItemsData } = useGet(
    `/v1/member/ortho-diary/hospital/${selectHospitalId}/treatment-items`,
    ["orthodonticDiaryTreatmentItems", selectHospitalId],
    0,
    !!selectHospitalId && isOpen, // Only fetch when modal is open and hospital is selected
    false
  );

  // Fetch orthodontic diary data for edit mode
  // Get the diary ID from patient_id (which is the ortho diary ID from URL params)
  const diaryId = diaryData?.patient_id || diaryData?.id;
  const apiUrl = diaryId
    ? `/v1/member/ortho-diary/${diaryId}/basic-info`
    : null;

  const { data: orthoDiaryData, isLoading: isDiaryLoading } = useGet(
    apiUrl,
    ["orthodonticDiaryBasicInfo", diaryId],
    0,
    mode === "edit" && !!diaryId && isOpen, // Only fetch when editing, diary ID exists and modal is open
    false
  );

  // Debug: Log API responses (moved after formData initialization)
  // Will be logged after useState declarations

  // Get hospital-specific orthodontic treatment items
  const hospitalTreatmentItems = React.useMemo(() => {
    if (treatmentItemsData?.code === "0000" && treatmentItemsData?.data) {
      // No need to filter by category - this endpoint returns only orthodontic items
      const items = treatmentItemsData.data.map((item) => ({
        id:
          item.hospital_treatment_item_id ||
          item.id ||
          item.hospital_treatment_id, // Try different field names
        hospital_treatment_item_id:
          item.hospital_treatment_item_id ||
          item.id ||
          item.hospital_treatment_id,
        code: item.code,
        name: item.name,
        type: item.type,
      }));
      return items;
    }
    return [];
  }, [treatmentItemsData]);

  // 폼 데이터
  const [formData, setFormData] = useState({
    // 일정관리
    treatmentStartDate: new Date(),
    expectedMonths: 24,

    // 비용관리
    estimates: [],
    discounts: [],
    prepaidAmount: 100000, // Default 100,000 won

    // 재료관리
    selectedMaterial: null,
    materialsUsed: [],

    // 안내사항
    notice: "",
    warranty: "",

    // 문서첨부
    attachedFiles: [],

    // 예상월비
    monthlyPayment: 200000, // Default 200,000 won

    // 추가비용 (edit mode only)
    additionalCosts: [],

    // 납입금액 (edit mode only)
    paymentAmounts: [],
  });

  // 임시 입력값 상태
  const [tempEstimate, setTempEstimate] = useState({ name: "", cost: "" });
  const [tempDiscount, setTempDiscount] = useState({ name: "", cost: "" });

  // Track original treatment items for deletion tracking
  const [originalTreatmentItems, setOriginalTreatmentItems] = useState([]);
  const [deletedTreatmentIds, setDeletedTreatmentIds] = useState([]);

  // Track original cost items for deletion tracking
  const [originalCostItems, setOriginalCostItems] = useState([]);
  const [deletedCostItemIds, setDeletedCostItemIds] = useState([]);

  // Track original prepaid amount for edit mode
  const [originalPrepaidInfo, setOriginalPrepaidInfo] = useState(null);

  // 수정 모달 상태
  const [editModal, setEditModal] = useState({
    isOpen: false,
    date: null,
  });
  const [tempAdditionalCost, setTempAdditionalCost] = useState({
    name: "",
    cost: "",
  });
  const [tempPaymentAmount, setTempPaymentAmount] = useState({
    name: "",
    cost: "",
  });

  // 수정 모드일 때 데이터 로드
  useEffect(() => {
    if (mode === "edit") {
      if (orthoDiaryData?.data) {
        const apiData = orthoDiaryData.data;

        // Group cost items by type
        const costItemsByType =
          apiData.cost_items?.reduce((acc, item) => {
            const type = item.type?.toLowerCase(); // Ensure lowercase
            if (!acc[type]) {
              acc[type] = [];
            }
            acc[type].push(item);
            return acc;
          }, {}) || {};

        const transformedData = {
          treatmentStartDate: apiData.start_date
            ? new Date(apiData.start_date)
            : new Date(),
          expectedMonths: apiData.treatment_duration_months || 24,

          estimates:
            costItemsByType.estimate?.map((item) => ({
              id: item.cost_item_id,
              name: item.label,
              cost: item.amount,
            })) || [],

          discounts:
            costItemsByType.discount?.map((item) => ({
              id: item.cost_item_id,
              name: item.label,
              cost: item.amount,
            })) || [],

          prepaidAmount:
            costItemsByType.prepaid?.reduce(
              (sum, item) => sum + item.amount,
              0
            ) || 0,

          additionalCosts:
            costItemsByType.additional?.map((item) => ({
              id: item.cost_item_id,
              date:
                item.created_at?.split(" ")[0] ||
                new Date().toISOString().split("T")[0],
              dateDisplay: (
                item.created_at?.split(" ")[0] ||
                new Date().toISOString().split("T")[0]
              )
                .slice(2)
                .replace(/-/g, "."),
              name: item.label || "",
              cost: item.amount || 0,
            })) || [],

          paymentAmounts:
            costItemsByType.payment?.map((item) => ({
              id: item.cost_item_id,
              date:
                item.created_at?.split(" ")[0] ||
                new Date().toISOString().split("T")[0],
              dateDisplay: (
                item.created_at?.split(" ")[0] ||
                new Date().toISOString().split("T")[0]
              )
                .slice(2)
                .replace(/-/g, "."),
              name: item.label || "",
              cost: item.amount || 0,
            })) || [],

          materialsUsed:
            apiData.treatment_items?.map((item) => ({
              id: item.ortho_diary_treatment_item_id,
              code: item.code,
              name: item.name,
              type: "material",
            })) || [],

          notice: apiData.precautions || "",
          warranty: apiData.warranty || "",
          // Parse warranty field to get attached files if it contains JSON data
          attachedFiles: (() => {
            try {
              if (apiData.warranty && typeof apiData.warranty === "string") {
                const parsedFiles = JSON.parse(apiData.warranty);
                if (Array.isArray(parsedFiles)) {
                  // Transform to match the file format used in the component
                  return parsedFiles.map((item) => ({
                    id: item.file?.file_id || Date.now() + Math.random(),
                    name: item.file?.filename || item.title || "Unknown file",
                    title: item.title,
                    file_id: item.file?.file_id,
                    filename: item.file?.filename,
                    file_url: item.file?.file_url,
                    size: item.file?.size || 0,
                  }));
                }
                return [];
              }
              return [];
            } catch (e) {
              // If warranty is not valid JSON, return empty array
              return [];
            }
          })(),

          monthlyPayment: apiData.expected_price_per_month || 0,
        };

        setFormData(transformedData);

        // Store original treatment item codes for tracking
        const originalCodes =
          apiData.treatment_items?.map((item) => item.code) || [];
        setOriginalTreatmentItems(originalCodes);

        // Store original cost item IDs for tracking
        const originalCostIds =
          apiData.cost_items
            ?.map((item) => item.cost_item_id)
            .filter((id) => id) || [];
        setOriginalCostItems(originalCostIds);

        // Store original prepaid info
        const prepaidItems = costItemsByType.prepaid || [];
        if (prepaidItems.length > 0) {
          setOriginalPrepaidInfo({
            id: prepaidItems[0].cost_item_id,
            amount: prepaidItems.reduce((sum, item) => sum + item.amount, 0),
          });
        }

        // Clear any previously tracked deletions
        setDeletedTreatmentIds([]);
        setDeletedCostItemIds([]);
      }
    }
  }, [mode, orthoDiaryData, isOpen]);

  // 견적 추가
  const addEstimate = () => {
    if (tempEstimate.name && tempEstimate.cost) {
      const newEstimate = {
        id: Date.now(),
        name: tempEstimate.name,
        cost: parseInt(tempEstimate.cost.replace(/,/g, "")) || 0,
      };
      setFormData((prev) => ({
        ...prev,
        estimates: [...(prev.estimates || []), newEstimate],
      }));
      setTempEstimate({ name: "", cost: "" });
    }
  };

  // 할인 추가
  const addDiscount = () => {
    if (tempDiscount.name && tempDiscount.cost) {
      const newDiscount = {
        id: Date.now(),
        name: tempDiscount.name,
        cost: parseInt(tempDiscount.cost.replace(/,/g, "")) || 0,
      };
      setFormData((prev) => ({
        ...prev,
        discounts: [...(prev.discounts || []), newDiscount],
      }));
      setTempDiscount({ name: "", cost: "" });
    }
  };

  // 저장 핸들러
  const handleSave = async () => {
    try {
      // Validate required fields
      if (!formData.treatmentStartDate) {
        alert("치료 시작일을 선택해주세요.");
        return;
      }

      if (!formData.expectedMonths || formData.expectedMonths <= 0) {
        alert("예상 개월 수를 입력해주세요.");
        return;
      }

      if (!formData.monthlyPayment || formData.monthlyPayment <= 0) {
        alert("예상월비를 입력해주세요.");
        return;
      }

      // Call parent's save handler with form data including deleted items and original codes
      await onSave({
        ...formData,
        deletedTreatmentIds: deletedTreatmentIds,
        originalTreatmentCodes: originalTreatmentItems,
        deletedCostItemIds: deletedCostItemIds,
        originalCostItems: originalCostItems,
        originalPrepaidInfo: originalPrepaidInfo,
      });
      // Note: Dialog will be closed by parent component on success
    } catch (error) {
      console.error("교정일기 저장 실패:", error);
    }
  };

  return (
    <Dialog
      title={mode === "create" ? "교정일기 신규 등록" : "교정일기 수정"}
      onClose={onClose}
      width={mode === "edit" ? 1400 : 1200}
      height={mode === "edit" ? 900 : 800}
      className="orthodontic-diary-dialog"
    >
      <div className="dialog-container">
        {/* Loading overlay for edit mode - show while loading or if no data yet */}
        {mode === "edit" && (isDiaryLoading || !orthoDiaryData) && (
          <div className="loading-overlay">
            <div className="loading-content">
              <div className="spinner"></div>
              <span className="loading-text">데이터를 불러오는 중...</span>
            </div>
          </div>
        )}
        {/* 메인 컨테이너 */}
        <div className="dialog-grid">
          {/* 왼쪽 열 */}
          <div className="left-column">
            {/* 일정관리 */}
            <Card className="dialog-card flex-auto">
              <CardTitle className="card-title">일정관리</CardTitle>
              <CardBody className="card-body schedule-section">
                <div className="form-row">
                  <span className="form-label">치료 시작일</span>
                  <input
                    type="date"
                    value={(() => {
                      if (!formData.treatmentStartDate) return "";
                      try {
                        if (
                          formData.treatmentStartDate instanceof Date &&
                          !isNaN(formData.treatmentStartDate)
                        ) {
                          return formData.treatmentStartDate
                            .toISOString()
                            .split("T")[0];
                        }
                        return "";
                      } catch (e) {
                        return "";
                      }
                    })()}
                    onChange={(e) => {
                      const dateValue = e.target.value;
                      if (dateValue) {
                        const newDate = new Date(dateValue);
                        if (!isNaN(newDate.getTime())) {
                          setFormData({
                            ...formData,
                            treatmentStartDate: newDate,
                          });
                        }
                      } else {
                        setFormData({ ...formData, treatmentStartDate: null });
                      }
                    }}
                    className="date-input"
                  />
                </div>

                <div className="form-row">
                  <span className="form-label">예상 개월 수</span>
                  <div className="months-input-group">
                    <input
                      type="number"
                      value={
                        formData.expectedMonths === ""
                          ? ""
                          : formData.expectedMonths
                      }
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          expectedMonths:
                            e.target.value === ""
                              ? ""
                              : parseInt(e.target.value) || 0,
                        })
                      }
                      min="1"
                      max="60"
                      className="months-input"
                    />
                    <span className="unit-text">개월</span>
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* 재료관리 */}
            <Card className="dialog-card flex-auto">
              <CardTitle className="card-title">치료 항목</CardTitle>
              <CardBody className="card-body materials-section">
                <div className="material-dropdown-container">
                  <div className="dropdown-row">
                    <DropDownList
                      data={hospitalTreatmentItems.filter(
                        (item) =>
                          // Filter out already selected items
                          !(formData.materialsUsed || []).some(
                            (used) => used.code === item.code
                          )
                      )}
                      textField="name"
                      dataItemKey="id"
                      value={formData.selectedMaterial}
                      onChange={(e) => {
                        if (e.target.value) {
                          const selectedItem = e.target.value;

                          // Check if this item was previously deleted and is being re-added
                          if (deletedTreatmentIds.includes(selectedItem.code)) {
                            // Remove from deleted list
                            setDeletedTreatmentIds((prev) =>
                              prev.filter((code) => code !== selectedItem.code)
                            );
                          }

                          const newMaterial = {
                            id: Date.now(), // Unique ID for React key
                            hospital_treatment_item_id:
                              selectedItem.hospital_treatment_item_id ||
                              selectedItem.id,
                            code: selectedItem.code, // This will be sent to API
                            name: selectedItem.name,
                            // If this was an original item being re-added, mark it
                            isReAdded: originalTreatmentItems.includes(
                              selectedItem.code
                            ),
                          };
                          setFormData({
                            ...formData,
                            selectedMaterial: null,
                            materialsUsed: [
                              ...(formData.materialsUsed || []),
                              newMaterial,
                            ],
                          });
                        }
                      }}
                      placeholder={
                        hospitalTreatmentItems.length > 0
                          ? "치료 항목을 선택하세요"
                          : "치료 항목 불러오는 중..."
                      }
                    />
                  </div>
                </div>

                <div className="material-chips-container">
                  {formData.materialsUsed &&
                    formData.materialsUsed.map((material) => (
                      <div key={material.id} className="material-chip">
                        <span>{material.name}</span>
                        <button
                          onClick={() => {
                            // Track deletion for any item that has a code (both original and newly added items)
                            if (material.code) {
                              setDeletedTreatmentIds((prev) => [
                                ...prev,
                                material.code,
                              ]);
                            }
                            setFormData({
                              ...formData,
                              materialsUsed: (
                                formData.materialsUsed || []
                              ).filter((m) => m.id !== material.id),
                            });
                          }}
                          className="remove-button"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                </div>
              </CardBody>
            </Card>

            {/* 예상월비 */}
            <Card className="dialog-card flex-auto">
              <CardTitle className="card-title">예상월비</CardTitle>
              <CardBody className="card-body monthly-payment-section">
                <div className="payment-input-wrapper">
                  <input
                    type="text"
                    value={(formData.monthlyPayment || 0).toLocaleString()}
                    onChange={(e) => {
                      const value = e.target.value.replace(/,/g, "");
                      const numValue = parseInt(value) || 0;
                      setFormData({ ...formData, monthlyPayment: numValue });
                    }}
                    className="payment-input"
                  />
                  <span className="currency-suffix">원</span>
                </div>
                <div className="payment-hint">월 납입 예정 금액</div>
              </CardBody>
            </Card>
          </div>

          {/* 가운데 열 - 비용관리 */}
          <div>
            <Card className="dialog-card full-height cost-card">
              <CardTitle className="card-title">비용관리</CardTitle>
              <CardBody className="cost-body">
                <div className="cost-scrollable">
                  {/* 견적비용 */}
                  <div className="cost-section">
                    <div className="section-title">견적비용</div>
                    {mode === "create" ? (
                      // Create mode - allow adding estimates
                      <>
                        <div className="input-row">
                          <input
                            type="text"
                            placeholder="항목명"
                            value={tempEstimate.name}
                            onChange={(e) =>
                              setTempEstimate({
                                ...tempEstimate,
                                name: e.target.value,
                              })
                            }
                            className="name-input"
                          />
                          <input
                            type="text"
                            placeholder="금액"
                            value={
                              tempEstimate.cost
                                ? parseInt(tempEstimate.cost).toLocaleString()
                                : ""
                            }
                            onChange={(e) => {
                              const value = e.target.value.replace(
                                /[^0-9]/g,
                                ""
                              );
                              setTempEstimate({ ...tempEstimate, cost: value });
                            }}
                            className="amount-input"
                          />
                          <Button onClick={addEstimate} className="add-button">
                            추가
                          </Button>
                        </div>
                        <div>
                          {formData.estimates &&
                            formData.estimates.map((item) => (
                              <div key={item.id} className="cost-item">
                                <span className="item-name">{item.name}</span>
                                <span className="item-amount">
                                  {(item.cost || 0).toLocaleString()}원
                                </span>
                                <button
                                  onClick={() => {
                                    // Track deletion if it's an existing item
                                    if (
                                      item.id &&
                                      originalCostItems.includes(item.id)
                                    ) {
                                      setDeletedCostItemIds((prev) => [
                                        ...prev,
                                        item.id,
                                      ]);
                                    }
                                    setFormData({
                                      ...formData,
                                      estimates: (
                                        formData.estimates || []
                                      ).filter((e) => e.id !== item.id),
                                    });
                                  }}
                                  className="delete-button"
                                >
                                  삭제
                                </button>
                              </div>
                            ))}
                        </div>
                      </>
                    ) : (
                      // Edit mode - allow adding and deleting estimates
                      <>
                        <div className="input-row">
                          <input
                            type="text"
                            placeholder="항목명"
                            value={tempEstimate.name}
                            onChange={(e) =>
                              setTempEstimate({
                                ...tempEstimate,
                                name: e.target.value,
                              })
                            }
                            className="name-input"
                          />
                          <input
                            type="text"
                            placeholder="금액"
                            value={
                              tempEstimate.cost
                                ? parseInt(tempEstimate.cost).toLocaleString()
                                : ""
                            }
                            onChange={(e) => {
                              const value = e.target.value.replace(
                                /[^0-9]/g,
                                ""
                              );
                              setTempEstimate({ ...tempEstimate, cost: value });
                            }}
                            className="amount-input"
                          />
                          <Button onClick={addEstimate} className="add-button">
                            추가
                          </Button>
                        </div>
                        <div>
                          {formData.estimates &&
                            formData.estimates.map((item) => (
                              <div key={item.id} className="cost-item">
                                <span className="item-name">{item.name}</span>
                                <span className="item-amount">
                                  {(item.cost || 0).toLocaleString()}원
                                </span>
                                <button
                                  onClick={() => {
                                    // Track deletion if it's an existing item
                                    if (
                                      item.id &&
                                      originalCostItems.includes(item.id)
                                    ) {
                                      setDeletedCostItemIds((prev) => [
                                        ...prev,
                                        item.id,
                                      ]);
                                    }
                                    setFormData({
                                      ...formData,
                                      estimates: (
                                        formData.estimates || []
                                      ).filter((e) => e.id !== item.id),
                                    });
                                  }}
                                  className="delete-button"
                                >
                                  삭제
                                </button>
                              </div>
                            ))}
                          {(formData.estimates || []).length === 0 && (
                            <div className="empty-state">
                              견적비용 항목이 없습니다
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>

                  {/* 할인비용 */}
                  <div className="cost-section">
                    <div className="section-title">할인비용</div>
                    <div className="input-row">
                      <input
                        type="text"
                        placeholder="항목명"
                        value={tempDiscount.name}
                        onChange={(e) =>
                          setTempDiscount({
                            ...tempDiscount,
                            name: e.target.value,
                          })
                        }
                        className="name-input"
                      />
                      <input
                        type="text"
                        placeholder="금액"
                        value={
                          tempDiscount.cost
                            ? parseInt(tempDiscount.cost).toLocaleString()
                            : ""
                        }
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^0-9]/g, "");
                          setTempDiscount({ ...tempDiscount, cost: value });
                        }}
                        className="amount-input"
                      />
                      <Button onClick={addDiscount} className="add-button">
                        추가
                      </Button>
                    </div>
                    <div>
                      {formData.discounts &&
                        formData.discounts.map((item) => (
                          <div key={item.id} className="cost-item">
                            <span className="item-name">{item.name}</span>
                            <span className="item-amount">
                              {(item.cost || 0).toLocaleString()}원
                            </span>
                            <button
                              onClick={() => {
                                // Track deletion if it's an existing item
                                if (
                                  item.id &&
                                  originalCostItems.includes(item.id)
                                ) {
                                  setDeletedCostItemIds((prev) => [
                                    ...prev,
                                    item.id,
                                  ]);
                                }
                                setFormData({
                                  ...formData,
                                  discounts: (formData.discounts || []).filter(
                                    (d) => d.id !== item.id
                                  ),
                                });
                              }}
                              className="delete-button"
                            >
                              삭제
                            </button>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* 기수납금액 */}
                  <div className="cost-section prepaid-section">
                    <div>
                      <div className="section-title">기수납금액</div>
                      <div className="prepaid-input-wrapper">
                        <input
                          type="text"
                          value={(formData.prepaidAmount || 0).toLocaleString()}
                          onChange={(e) => {
                            const value = e.target.value.replace(/,/g, "");
                            const numValue = parseInt(value) || 0;
                            setFormData({
                              ...formData,
                              prepaidAmount: numValue,
                            });
                          }}
                          className="prepaid-input"
                        />
                        <span className="currency-text">원</span>
                      </div>
                      {mode === "edit" && (
                        <div className="prepaid-hint">
                          * 기수납금액을 변경하면 기존 금액은 삭제되고 새로운
                          금액으로 대체됩니다.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 추가비용 - Edit Mode Only */}
                  {mode === "edit" && (
                    <div className="cost-section">
                      <div className="section-title">추가비용</div>
                      <div>
                        {(formData.additionalCosts || []).map((item) => (
                          <div key={item.id} className="cost-item">
                            <span className="item-date">
                              {item.dateDisplay ||
                                item.date.slice(2).replace(/-/g, ".")}
                            </span>
                            <span className="item-name">{item.name}</span>
                            <span className="item-amount">
                              {(item.cost || 0).toLocaleString()}원
                            </span>
                            <button
                              onClick={() => {
                                setEditModal({
                                  isOpen: true,
                                  date: item.date,
                                  dateDisplay:
                                    item.dateDisplay ||
                                    item.date.slice(2).replace(/-/g, "."),
                                });
                              }}
                              className="ortho-edit-button"
                            >
                              수정하기
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 납입금액 - Edit Mode Only */}
                  {mode === "edit" && (
                    <div className="cost-section">
                      <div className="section-title">납입금액</div>
                      <div>
                        {(formData.paymentAmounts || []).map((item) => (
                          <div key={item.id} className="cost-item">
                            <span className="item-date">
                              {item.dateDisplay ||
                                item.date.slice(2).replace(/-/g, ".")}
                            </span>
                            <span className="item-name">{item.name}</span>
                            <span className="item-amount">
                              {(item.cost || 0).toLocaleString()}원
                            </span>
                            <button
                              onClick={() => {
                                setEditModal({
                                  isOpen: true,
                                  date: item.date,
                                  dateDisplay:
                                    item.dateDisplay ||
                                    item.date.slice(2).replace(/-/g, "."),
                                });
                              }}
                              className="ortho-edit-button"
                            >
                              수정하기
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                {/* 요약 - Outside scrollable area */}
                <div className="cost-summary">
                  {mode === "create" ? (
                    // Create mode summary
                    <>
                      <div className="summary-row">
                        <span className="label">견적비용</span>
                        <span className="value">
                          {(formData.estimates || [])
                            .reduce((sum, item) => sum + (item.cost || 0), 0)
                            .toLocaleString()}
                          원
                        </span>
                      </div>
                      <div className="summary-row">
                        <span className="label">할인비용</span>
                        <span className="value">
                          {(formData.discounts || [])
                            .reduce((sum, item) => sum + (item.cost || 0), 0)
                            .toLocaleString()}
                          원
                        </span>
                      </div>
                      <div className="summary-row divider">
                        <span className="label">기수납금액</span>
                        <span className="value">
                          {(formData.prepaidAmount || 0).toLocaleString()}원
                        </span>
                      </div>
                      <div className="total-row">
                        <span className="label">총 치료비용</span>
                        <span className="value">
                          {(
                            (formData.estimates || []).reduce(
                              (sum, item) => sum + (item.cost || 0),
                              0
                            ) -
                            (formData.discounts || []).reduce(
                              (sum, item) => sum + (item.cost || 0),
                              0
                            )
                          ).toLocaleString()}
                          원
                        </span>
                      </div>
                    </>
                  ) : (
                    // Edit mode summary
                    <div className="cost-summary edit-mode">
                      <div className="summary-row">
                        <span className="label">총 치료비용</span>
                        <span className="value">
                          {(
                            (formData.estimates || []).reduce(
                              (sum, item) => sum + (item.cost || 0),
                              0
                            ) -
                            (formData.discounts || []).reduce(
                              (sum, item) => sum + (item.cost || 0),
                              0
                            ) +
                            (formData.additionalCosts || []).reduce(
                              (sum, item) => sum + (item.cost || 0),
                              0
                            )
                          ).toLocaleString()}
                          원
                        </span>
                      </div>
                      <div className="summary-row payment-row">
                        <span className="label">납입금액</span>
                        <span className="value">
                          {(
                            (formData.prepaidAmount || 0) +
                            (formData.paymentAmounts || []).reduce(
                              (sum, item) => sum + (item.cost || 0),
                              0
                            )
                          ).toLocaleString()}
                          원
                        </span>
                      </div>
                      <div className="summary-row remaining-row">
                        <span className="label">남은 금액</span>
                        <span className="value">
                          {(
                            (formData.estimates || []).reduce(
                              (sum, item) => sum + (item.cost || 0),
                              0
                            ) -
                            (formData.discounts || []).reduce(
                              (sum, item) => sum + (item.cost || 0),
                              0
                            ) -
                            (formData.prepaidAmount || 0) +
                            (formData.additionalCosts || []).reduce(
                              (sum, item) => sum + (item.cost || 0),
                              0
                            ) -
                            (formData.paymentAmounts || []).reduce(
                              (sum, item) => sum + (item.cost || 0),
                              0
                            )
                          ).toLocaleString()}
                          원
                        </span>
                      </div>
                      <div className="summary-row monthly-row">
                        <span className="label">예상 월비</span>
                        <span className="value">
                          {(formData.monthlyPayment || 0).toLocaleString()}원
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </CardBody>
            </Card>
          </div>

          {/* 오른쪽 열 */}
          <div className="right-column">
            {/* 안내사항 */}
            <Card className="dialog-card flex-fill">
              <CardTitle className="card-title">안내사항</CardTitle>
              <CardBody className="card-body notice-section">
                <TextArea
                  value={formData.notice}
                  onChange={(e) =>
                    setFormData({ ...formData, notice: e.target.value })
                  }
                  placeholder="환자에게 전달할 안내사항을 입력하세요..."
                  className="notice-textarea"
                  maxLength={500}
                />
                <div className="char-count">
                  {(formData.notice || "").length}/500
                </div>
              </CardBody>
            </Card>

            {/* 문서 첨부 */}
            <Card className="dialog-card flex-fill">
              <CardTitle className="card-title">문서 첨부</CardTitle>
              <CardBody className="card-body file-upload-section">
                <div className="upload-area">
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      const newFiles = files.map((file) => ({
                        id: Date.now() + Math.random(),
                        name: file.name,
                        size: file.size,
                        file: file,
                      }));
                      setFormData({
                        ...formData,
                        attachedFiles: [
                          ...(formData.attachedFiles || []),
                          ...newFiles,
                        ],
                      });
                      e.target.value = "";
                    }}
                    className="upload-input"
                  />
                  <div className="upload-icon">☁️</div>
                  <p className="upload-text">파일을 클릭하거나 드래그하세요</p>
                  <p className="upload-hint">PDF, JPG, PNG (최대 10MB)</p>
                </div>

                {/* 첨부된 파일 리스트 */}
                {(formData.attachedFiles || []).length > 0 && (
                  <div className="file-list">
                    {formData.attachedFiles &&
                      formData.attachedFiles.map((file) => (
                        <div key={file.id} className="file-item">
                          <span className="file-name">📄 {file.name}</span>
                          <button
                            onClick={() => {
                              setFormData({
                                ...formData,
                                attachedFiles: (
                                  formData.attachedFiles || []
                                ).filter((f) => f.id !== file.id),
                              });
                            }}
                            className="remove-file"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </CardBody>
            </Card>
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="dialog-footer">
          <Button
            onClick={onClose}
            fillMode="outline"
            themeColor="base"
            disabled={isSaving}
          >
            취소
          </Button>
          <Button onClick={handleSave} themeColor="primary" disabled={isSaving}>
            {isSaving ? "저장 중..." : "저장"}
          </Button>
        </div>
      </div>

      {/* 수정 모달 */}
      {editModal.isOpen && (
        <Dialog
          title={`${
            editModal.dateDisplay || editModal.date.slice(2).replace(/-/g, ".")
          } 일기 금액 수정`}
          onClose={() => {
            setEditModal({ isOpen: false, date: null });
            setTempAdditionalCost({ name: "", cost: "" });
            setTempPaymentAmount({ name: "", cost: "" });
          }}
          width={500}
        >
          <div style={{ padding: "20px" }}>
            {/* 납입금액 */}
            <div style={{ marginBottom: "16px" }}>
              <div
                style={{
                  fontSize: "14px",
                  fontWeight: "600",
                  marginBottom: "12px",
                  color: "#374151",
                }}
              >
                납입금액
              </div>
              <div style={{ display: "flex", gap: "6px", marginBottom: "8px" }}>
                <input
                  type="text"
                  placeholder="항목명"
                  value={tempPaymentAmount.name}
                  onChange={(e) =>
                    setTempPaymentAmount({
                      ...tempPaymentAmount,
                      name: e.target.value,
                    })
                  }
                  style={{
                    flex: 1,
                    height: "32px",
                    padding: "6px 10px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "6px",
                    fontSize: "13px",
                    outline: "none",
                  }}
                />
                <input
                  type="text"
                  placeholder="금액"
                  value={
                    tempPaymentAmount.cost
                      ? parseInt(tempPaymentAmount.cost).toLocaleString()
                      : ""
                  }
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, "");
                    setTempPaymentAmount({ ...tempPaymentAmount, cost: value });
                  }}
                  style={{
                    width: "100px",
                    height: "32px",
                    padding: "6px 10px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "6px",
                    fontSize: "13px",
                    outline: "none",
                    textAlign: "right",
                  }}
                />
                <Button
                  onClick={() => {
                    if (tempPaymentAmount.name && tempPaymentAmount.cost) {
                      const newItem = {
                        id: Date.now(),
                        date: editModal.date,
                        dateDisplay: editModal.date.slice(2).replace(/-/g, "."),
                        name: tempPaymentAmount.name,
                        cost: parseInt(tempPaymentAmount.cost) || 0,
                      };
                      setFormData({
                        ...formData,
                        paymentAmounts: [
                          ...(formData.paymentAmounts || []),
                          newItem,
                        ],
                      });
                      setTempPaymentAmount({ name: "", cost: "" });
                    }
                  }}
                  style={{
                    backgroundColor: "#3b82f6",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    padding: "6px 12px",
                    fontSize: "12px",
                    fontWeight: "500",
                    cursor: "pointer",
                  }}
                >
                  추가
                </Button>
              </div>
              <div style={{ maxHeight: "120px", overflowY: "auto" }}>
                {(formData.paymentAmounts || [])
                  .filter((item) => item.date === editModal.date)
                  .map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        marginBottom: "4px",
                        padding: "8px 10px",
                        backgroundColor: "#f9fafb",
                        borderRadius: "6px",
                        border: "1px solid #e5e7eb",
                        fontSize: "12px",
                      }}
                    >
                      <span style={{ flex: 1, color: "#374151" }}>
                        {item.name}
                      </span>
                      <span style={{ fontWeight: "500", marginRight: "10px" }}>
                        {(item.cost || 0).toLocaleString()}원
                      </span>
                      <button
                        onClick={() => {
                          // Track deletion if it's an existing item from database
                          if (item.id && originalCostItems.includes(item.id)) {
                            setDeletedCostItemIds((prev) => [...prev, item.id]);
                          }
                          setFormData({
                            ...formData,
                            paymentAmounts: (
                              formData.paymentAmounts || []
                            ).filter((p) => p.id !== item.id),
                          });
                        }}
                        style={{
                          backgroundColor: "#ef4444",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          padding: "2px 8px",
                          fontSize: "11px",
                          cursor: "pointer",
                        }}
                      >
                        삭제
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            {/* 추가비용 */}
            <div style={{ marginBottom: "24px" }}>
              <div
                style={{
                  fontSize: "14px",
                  fontWeight: "600",
                  marginBottom: "12px",
                  color: "#374151",
                }}
              >
                추가비용
              </div>
              <div style={{ display: "flex", gap: "6px", marginBottom: "8px" }}>
                <input
                  type="text"
                  placeholder="항목명"
                  value={tempAdditionalCost.name}
                  onChange={(e) =>
                    setTempAdditionalCost({
                      ...tempAdditionalCost,
                      name: e.target.value,
                    })
                  }
                  style={{
                    flex: 1,
                    height: "32px",
                    padding: "6px 10px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "6px",
                    fontSize: "13px",
                    outline: "none",
                  }}
                />
                <input
                  type="text"
                  placeholder="금액"
                  value={
                    tempAdditionalCost.cost
                      ? parseInt(tempAdditionalCost.cost).toLocaleString()
                      : ""
                  }
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, "");
                    setTempAdditionalCost({
                      ...tempAdditionalCost,
                      cost: value,
                    });
                  }}
                  style={{
                    width: "100px",
                    height: "32px",
                    padding: "6px 10px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "6px",
                    fontSize: "13px",
                    outline: "none",
                    textAlign: "right",
                  }}
                />
                <Button
                  onClick={() => {
                    if (tempAdditionalCost.name && tempAdditionalCost.cost) {
                      const newItem = {
                        id: Date.now(),
                        date: editModal.date,
                        dateDisplay: editModal.date.slice(2).replace(/-/g, "."),
                        name: tempAdditionalCost.name,
                        cost: parseInt(tempAdditionalCost.cost) || 0,
                      };
                      setFormData({
                        ...formData,
                        additionalCosts: [
                          ...(formData.additionalCosts || []),
                          newItem,
                        ],
                      });
                      setTempAdditionalCost({ name: "", cost: "" });
                    }
                  }}
                  style={{
                    backgroundColor: "#3b82f6",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    padding: "6px 12px",
                    fontSize: "12px",
                    fontWeight: "500",
                    cursor: "pointer",
                  }}
                >
                  추가
                </Button>
              </div>
              <div style={{ maxHeight: "120px", overflowY: "auto" }}>
                {(formData.additionalCosts || [])
                  .filter((item) => item.date === editModal.date)
                  .map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        marginBottom: "4px",
                        padding: "8px 10px",
                        backgroundColor: "#f9fafb",
                        borderRadius: "6px",
                        border: "1px solid #e5e7eb",
                        fontSize: "12px",
                      }}
                    >
                      <span style={{ flex: 1, color: "#374151" }}>
                        {item.name}
                      </span>
                      <span style={{ fontWeight: "500", marginRight: "10px" }}>
                        {(item.cost || 0).toLocaleString()}원
                      </span>
                      <button
                        onClick={() => {
                          // Track deletion if it's an existing item from database
                          if (item.id && originalCostItems.includes(item.id)) {
                            setDeletedCostItemIds((prev) => [...prev, item.id]);
                          }
                          setFormData({
                            ...formData,
                            additionalCosts: (
                              formData.additionalCosts || []
                            ).filter((c) => c.id !== item.id),
                          });
                        }}
                        style={{
                          backgroundColor: "#ef4444",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          padding: "2px 8px",
                          fontSize: "11px",
                          cursor: "pointer",
                        }}
                      >
                        삭제
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "center" }}>
              <Button
                themeColor="primary"
                onClick={() => {
                  setEditModal({ isOpen: false, date: null });
                  setTempAdditionalCost({ name: "", cost: "" });
                  setTempPaymentAmount({ name: "", cost: "" });
                }}
                style={{ minWidth: "80px" }}
              >
                저장
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </Dialog>
  );
};

export { OrthodonticDiaryDialog };
export default OrthodonticDiaryDialog;
