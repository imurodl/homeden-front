/**
 * ToothSelectionPopup
 *-------------------------------------------------------------------------------------------
 * 치식 선택 팝업 컴포넌트
 * ConsultantEditPanel에서 분리된 치식 선택 관련 팝업
 *-------------------------------------------------------------------------------------------
 */
import React from "react";
import { Popup } from "@progress/kendo-react-popup";
import {
  ToothSelectPanel,
  ToothTopBottomSelectPanel,
  ToothTotalSelectPanel,
} from "components/report3/Checkup3Common";

export const ToothSelectionPopup = React.memo((props) => {
  const {
    anchor,
    show,
    item,
    data,
    onSave,
    onClose,
    ToothPanel,
    TopBottomPanel,
    TotalPanel
  } = props;

  const renderToothPanel = () => {
    if (!show) return null;

    switch (item?.type) {
      case 0:
        return (
          <ToothPanel 
            selItem={item} 
            data={data} 
            onSave={onSave} 
            onClose={onClose} 
          />
        );
      case 1:
        return (
          <TopBottomPanel 
            selItem={item} 
            data={data} 
            onSave={onSave} 
            onClose={onClose} 
          />
        );
      default:
        return (
          <TotalPanel 
            selItem={item} 
            data={data} 
            onSave={onSave} 
            onClose={onClose} 
          />
        );
    }
  };

  return (
    <Popup
      anchor={anchor}
      show={show}
      popupClass={"popup-tooth-content"}
      animate={false}
    >
      {renderToothPanel()}
    </Popup>
  );
});