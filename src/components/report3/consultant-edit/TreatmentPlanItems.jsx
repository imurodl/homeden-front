/**
 * TreatmentPlanItems
 *-------------------------------------------------------------------------------------------
 * 치료 계획 아이템 선택/편집 팝업 컴포넌트
 * ConsultantEditPanel에서 분리된 컴포넌트
 *-------------------------------------------------------------------------------------------
 */
import React from "react";
import { Button } from "@progress/kendo-react-buttons";
import { MessageDialog } from "components/common/MessageDialog";
import { SimpleInlineEditGrid } from "components/Grid/SimpleInlineEditGrid";
import { useTreatmentOptionListStore } from "components/report3/useCheckup3Stores";
import { CommandCell } from "./CommandCell";

const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [{ field: "part", dir: "asc" }];

export const TreatmentPlanItems = (props) => {
  const { selItem, data, onSave, onClose } = props;
  const [msg, setMsg] = React.useState({ visible: false });
  const { treatmentOptionList } = useTreatmentOptionListStore();
  const [optionList, setOptionList] = React.useState([]);
  const [dataList, setDataList] = React.useState([]);

  React.useEffect(() => {
    setDataList(initDataGrid(data));
  }, [data]);

  //초기 설정 (id 추가)
  function initDataGrid(items) {
    const newData = items.map((item, index) => ({
      ...item,
      id: index + 1,
      inEdit: false,
    }));
    return newData;
  }

  /* 옵션 리스트 조회 */
  React.useEffect(() => {
    if (treatmentOptionList && selItem) {
      let filteredOptions = treatmentOptionList.filter(
        (option) => option.item_code === selItem.code
      );
      
      // 임플란트 항목에서는 0원 옵션 숨기기 (단, '보험' 옵션은 제외)
      if (selItem.name?.includes('임플란트')) {
        filteredOptions = filteredOptions.filter(option => 
          option.price > 0 || option.name?.includes('보험')
        );
      }
      
      setOptionList(filteredOptions);
    }
  }, [treatmentOptionList, selItem]);

  /* 옵션 변경 처리 */
  const handleChangeData = (changeData) => {
    setDataList(changeData);
  };

  /* 전체 선택 처리 */
  const handleSelectAll = () => {
    const updatedData = dataList.map((item) => ({
      ...item,
      select: 1,
    }));
    setDataList(updatedData);
  };

  /* 전체 취소 처리 */
  const handleUnselectAll = () => {
    const updatedData = dataList.map((item) => ({
      ...item,
      select: 0,
    }));
    setDataList(updatedData);
  };

  /* 저장 버튼 클릭 */
  const handleSave = () => {
    //dataList의 select 항목을 boolean에서 0,1로 변경
    const newDataList = dataList.map((item) => ({
      ...item,
      select: Number(item.select) === 1 ? 1 : 0,
    }));
    
    onSave?.(newDataList);
    onClose?.();
  };

  return (
    <div style={{ padding: "10px" }}>
      <MessageDialog
        msg={msg}
        setMsg={setMsg}
        onOk={() => setMsg({ visible: false })}
      />
      <div style={{ backgroundColor: "white", padding: "10px" }}>
        {/* 전체 선택/취소 버튼 추가 */}
        <div className="d-flex mb-2">
          <Button
            className="mr-2"
            themeColor={"primary"}
            onClick={handleSelectAll}
          >
            전체 선택
          </Button>
          <Button onClick={handleUnselectAll}>전체 취소</Button>
        </div>
        <SimpleInlineEditGrid
          dataItemKey={DATA_ITEM_KEY}
          initialSort={INITIAL_SORT}
          gridData={dataList}
          isShowToolBar={false}
          height={"300px"}
          columns={[
            {
              type: "text",
              field: "select",
              editor: "boolean",
              title: `선택`,
              width: "50px",
              editable: true,
              filterable: false,
              sortable: false,
              columnMenu: false,
            },
            {
              type: "text",
              field: "part",
              title: `부위`,
              width: "80px",
              editable: false,
              filterable: false,
              sortable: true,
              columnMenu: false,
            },
            {
              type: "text",
              field: "",
              title: `옵션`,
              width: "300px",
              editable: false,
              filterable: false,
              sortable: false,
              cells: {
                data: (props) => (
                  <CommandCell
                    {...props}
                    dataList={dataList}
                    optionList={optionList}
                    onChangeData={handleChangeData}
                  />
                ),
              },
            },
            {
              type: "number",
              editor: "numeric",
              field: "price",
              title: `가격`,
              width: "200px",
              editable: true,
              filterable: false,
              sortable: true,
              columnMenu: false,
            },
          ]}
          onChange={handleChangeData}
        />
      </div>
      {/* 처리 버튼 */}
      <div className="pt-3 d-flex justify-content-end">
        <Button className="mr-2" themeColor={"primary"} onClick={handleSave}>
          {" "}
          저장
        </Button>
        <Button
          themeColor={"base"}
          onClick={() => {
            onClose?.();
          }}
        >
          닫기
        </Button>
      </div>
    </div>
  );
};