/**
 * CommandCell
 *-------------------------------------------------------------------------------------------
 * 치료 계획 그리드의 옵션 선택 셀 컴포넌트
 * ConsultantEditPanel에서 분리된 컴포넌트
 *-------------------------------------------------------------------------------------------
 */
import React from "react";
import { MultiColumnComboBox } from "@progress/kendo-react-dropdowns";

export const CommandCell = (props) => {
  const { dataItem, dataList, optionList, onChangeData } = props;
  const [selectedOption, setSelectedOption] = React.useState(null);

  /* 초기 옵션 자동 선택 */
  React.useEffect(() => {
    if (optionList && dataItem) {
      const Option = optionList.find(
        (option) => option.code === dataItem.option_code
      );
      setSelectedOption(Option);
    }
  }, [optionList, dataItem]);

  /* 선택된 옵션 변경 처리 */
  const handleOptionChange = (event) => {
    const selected = event.target.value; //선택옵션
    setSelectedOption(selected);
    // 선택된 옵션의 정보로 데이터 업데이트
    if (selected) {
      const newData = dataList.map((item) => {
        if (item.id === dataItem.id) {
          return {
            ...item,
            option_name: selected.name,
            price: selected.price,
            option_code: selected.code,
          };
        }
        return item;
      });
      onChangeData(newData);
    }
  };

  return (
    <td className="k-command-cell">
      <MultiColumnComboBox
        data={optionList}
        value={selectedOption}
        onChange={handleOptionChange}
        textField="name"
        dataItemKey="code"
        columns={[
          { field: "name", header: "옵션명", width: "200px" },
          { field: "price", header: "가격", width: "100px", format: "{0:n0}" },
        ]}
        style={{ width: "100%" }}
      />
    </td>
  );
};