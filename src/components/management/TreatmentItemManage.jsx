/**
 * TreatmentItems
 *-------------------------------------------------------------------------------------------
 * TreatmentItems 페이지
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import Enumerable from "linq";
import { useQueryClient } from '@tanstack/react-query';
import { useLocalization } from '@progress/kendo-react-intl';
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  CardActions,
  CardFooter,
} from "@progress/kendo-react-layout";


import { Button } from '@progress/kendo-react-buttons';
import { useGet, usePut, getFormatDate,useSelectHospitalIdStore} from 'libs';
import { DetailGrid } from 'components/Grid/DetailGrid'
import { statusDef, memberTypeDef, emptyExtInfo, emptyImage, defaultAvatar  } from 'data/defineDatas'
import { MessageDialog } from 'components/common/MessageDialog';
import { TreatmentItems } from 'components/treatmentitems/TreatmentItems';  
import { TreatmentInfo } from 'components/treatmentitems/TreatmentInfo';
import { TreatmentOptions } from 'components/treatmentitems/TreatmentOptions';


/* 치료 항목 리스트 정보 */
export const TreatmentItemManage = () => {
  const localizationService = useLocalization();
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({visible:false});
  const {selectHospitalId} = useSelectHospitalIdStore(state => state);	//선택 작업 의료기관
  const [selectedItem, setSelectedItem] = React.useState(null);


  /* 치료 옵션 조회 */
  const { data: data1 } = useGet(`/v1/dentist/checkup-report3/hospital-treatment-option/list/${selectHospitalId}`,[`treatmentoptionlist`,selectHospitalId],0,true,false);
  const totalOptionList = React.useMemo( 
    () => {
      if(data1?.success && data1?.data) {   
        return data1?.data.map((data,index) => {
          return {
            ...data, 
            id: data.code || data.id || index,
            //video_info: (data?.video_info === "" || !data?.video_info) ? [] : JSON.parse(data?.video_info),
            image_info: (data?.image_info === "" || !data?.image_info) ? [] : JSON.parse(data?.image_info),
            info: (data?.info === "" || !data?.info) ? {} : JSON.parse(data?.info),
            updated: getFormatDate(data?.updated,"yyyy/MM/dd"),
            created:getFormatDate(data?.created,"yyyy/MM/dd"),
          }
        });
      }     
      return [];
  }, [data1]);

  /* 치료 항목 조회 */
  const { data: data2 } = useGet(`/v1/dentist/checkup-report3/hospital-treatment-item/list/${selectHospitalId}`,[`treatmentitemlist`,selectHospitalId],0,true,false);
  const totalItemList = React.useMemo( 
    () => {
      if(data2?.success && data2?.data) {   
        return data2?.data.map((data,index) => {
          return {
            ...data, 
            id: data.code || data.id || index,
            //video_info: (data?.video_info === "" || !data?.video_info) ? [] : JSON.parse(data?.video_info),
            image_info: (data?.image_info === "" || !data?.image_info) ? [] : JSON.parse(data?.image_info),
            info: (data?.info === "" || !data?.info) ? {} : JSON.parse(data?.info),
            updated: getFormatDate(data?.updated,"yyyy/MM/dd"),
            created:getFormatDate(data?.created,"yyyy/MM/dd"),
            //options: getOptions(data?.code)
          }
        });
      }     
      return [];
  }, [data2]);

 
  React.useEffect(() => {
    //갱신 후 기존 선택 아이템 조회
    if(selectedItem){
      const item = totalItemList.find((item) => item.code === selectedItem.code);

      if(item){
        setSelectedItem(item);
      }
    }
  }, [totalItemList]); 



  /* 선택 아이템의 옵션만 필터링 */
  const optionDatas = React.useMemo(() => {
    const newDatas = (selectedItem) ? Enumerable.from(totalOptionList).where((item) => item.item_code === selectedItem.code).toArray() : [];
    return newDatas.map((data) => {
      return {
        ...data, 
        default: (selectedItem?.default_option_code === data?.code) ? true : false
      }
    });
  }, [selectedItem, totalOptionList]);

  /* 아이템 항목 수정  */
  const { mutate: updateItem} = usePut([`updateItem`,selectHospitalId], [], 0, 
    (data) => onSuccess(data), 
    (error) => setMsg({visible: true, title:`항목 수정`,msg:`항목 수정에 실패했습니다`})
  );
  const onSuccess = (data) => {
    if(data?.success) {
      setMsg({visible: true, title:"정보 수정",msg:"정상적으로 수정되었습니다", isSuccess:true});
      queryClient.invalidateQueries({ queryKey: [`treatmentitemlist`,selectHospitalId] }); //요청 리스트 무효화하고 다시 조회
      queryClient.invalidateQueries({ queryKey: [`treatmentoptionlist`,selectHospitalId] }); //요청 리스트 무효화하고 다시 조회
    } else {
      setMsg({visible: true,title:"정보 수정",msg:data?.message});
    }
  }

  /* 옵션 수정 */
  const { mutate: updateOption} = usePut([`updateOption`,selectHospitalId], [], 0, 
    (data) => updateSuccess(data), 
    (error) => setMsg({visible: true, title:`옵션 수정`,msg:`옵션 수정에 실패했습니다`})
  );
  const updateSuccess = (data) => {
    if(data?.success) {
      queryClient.invalidateQueries({ queryKey: [`treatmentoptionlist`,selectHospitalId] }); //요청 리스트 무효화하고 다시 조회
      queryClient.invalidateQueries({ queryKey: [`treatmentoptionlist`,selectHospitalId] }); //요청 리스트 무효화하고 다시 조회
    } else {
      setMsg({visible: true,title:"정보 수정",msg:data?.message});
    }
  }


  const TreatmentProps = {
    totalItemList: totalItemList,
    selectedItem: selectedItem,
    setSelectedItem: setSelectedItem,
    totalOptionList: totalOptionList,
    optionDatas: optionDatas,
    updateItem: updateItem,
    updateOption: updateOption,
    adminMode: false,
	};


  return  (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
      
      <div className="treatment-container">
        <div className="intro-header">
          <h3 className="intro-title">치료 항목 관리</h3>
          <p className="intro-description">
            치료 항목과 옵션을 관리합니다. 
            각 치료 항목에 대한 상세 정보와 옵션을 설정하여 환자에게 제공할 수 있습니다.
          </p>
        </div>
        
        <div className="treatment-layout">
          <div className="column-left">
            <div className="section-container">
              <h3 className="section-header">치료 항목</h3>
              <div className="section-content">
          <TreatmentItems {...TreatmentProps} addEnable={false} editEnable={false}/>
              </div>
            </div>
            
            <div className="section-container">
              <h3 className="section-header">치료 옵션</h3>
              <div className="section-content">
          <TreatmentOptions {...TreatmentProps} addEnable={false} editEnable={true} onlyEditCommand={true}/> 
              </div>
            </div>
        </div>

          <div className="column-right">
            <div className="section-container">
              <h3 className="section-header">상세 정보</h3>
              <div className="section-content">
          <TreatmentInfo {...TreatmentProps}/>
        </div> 
            </div>
          </div>
        </div>
      </div>

      <style>
        {`
          .treatment-container {
            padding: 10px;
            max-width: 100%;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          }
          
          .intro-header {
            margin-bottom: 20px;
            border-bottom: 1px solid #e6effd;
            padding-bottom: 16px;
          }
          
          .intro-title {
            font-size: 24px;
            font-weight: 600;
            color: #333;
            margin-bottom: 8px;
          }
          
          .intro-description {
            color: #666;
            font-size: 15px;
            line-height: 1.5;
          }
          
          .treatment-layout {
            display: flex;
            gap: 20px;
          }
          
          .column-left, .column-right {
            display: flex;
            flex-direction: column;
            gap: 20px;
          }
          
          .column-left {
            flex: 1;
          }
          
          .column-right {
            flex: 2;
          }
          
          .section-container {
            margin-bottom: 20px;
            background-color: #fff;
            border-radius: 12px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
            overflow: hidden;
            transition: all 0.3s ease;
          }
          
          .section-container:hover {
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          }
          
          .section-header {
            background-color: #f0f7ff;
            color: #1976d2;
            padding: 16px 20px;
            margin: 0;
            font-size: 18px;
            font-weight: 600;
            border-left: 4px solid #1976d2;
          }
          
          .section-content {
            padding: 20px;
          }
          
          /* 내부 카드 스타일 조정 */
          .section-content .k-card {
            box-shadow: none;
            border: none;
          }
          
          /* 왼쪽 컬럼에서만 카드 헤더 숨김 (TreatmentInfo 제외) */
          .column-left .section-content .k-card-header {
            display: none;
          }
          
          .section-content .k-card-body {
            padding: 0;
          }
          
          /* 치료옵션 테이블 스타일 조정 */
          .treatment-options-table .k-grid-header th[data-field="default"],
          .k-grid-header th[data-field="default"],
          th[data-field="default"],
          td[data-field="default"] {
            width: 100px !important;
            min-width: 100px !important;
          }
          
          .treatment-options-table .k-grid-header th[data-field="name"],
          .k-grid-header th[data-field="name"],
          th[data-field="name"],
          td[data-field="name"] {
            width: 200px !important;
            max-width: 200px !important;
          }
          
          .treatment-options-table .k-grid-header th[data-field="fee"],
          .k-grid-header th[data-field="fee"],
          th[data-field="fee"],
          td[data-field="fee"] {
            width: 150px !important;
            max-width: 150px !important;
          }
          
          /* 모던 테이블 스타일 */
          .modern-table {
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
            transition: all 0.3s ease;
            border: 1px solid #e0e7ff;
          }
          
          .modern-table:hover {
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
          }
          
          /* 테이블 헤더 스타일 */
          .section-content .k-grid-header,
          .k-grid-header {
            background: linear-gradient(to right, #f0f4ff, #e6f0ff);
            border-bottom: 1px solid #d8e2ff;
          }
          
          .section-content .k-grid-header .k-cell-inner,
          .k-grid-header .k-cell-inner {
            white-space: normal !important;
            overflow: visible !important;
            text-overflow: clip !important;
            font-weight: 600;
            line-height: 1.3;
            padding: 14px 8px;
            text-align: center;
            color: #2c2e3e;
            font-size: 14px;
            letter-spacing: 0.2px;
          }
          
          .section-content .k-grid-header .k-table-header-cell,
          .k-grid-header .k-table-header-cell {
            vertical-align: middle;
            background-color: transparent;
            transition: background-color 0.2s;
          }
          
          .section-content .k-grid-header .k-table-header-cell:hover,
          .k-grid-header .k-table-header-cell:hover {
            background-color: #e6eeff;
          }
          
          /* 테이블 행 스타일 */
          .section-content .k-grid-content td,
          .k-grid-content td {
            padding: 14px 10px;
            vertical-align: middle;
            border-bottom: 1px solid #eef2ff;
            font-size: 14px;
            transition: all 0.2s;
          }
          
          .section-content .k-grid-content tr,
          .k-grid-content tr {
            transition: all 0.25s ease;
          }
          
          .section-content .k-grid-content tr:nth-child(even),
          .k-grid-content tr:nth-child(even) {
            background-color: #f8faff;
          }
          
          .section-content .k-grid-content tr:hover,
          .k-grid-content tr:hover {
            background-color: #f0f7ff;
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.05);
            z-index: 1;
            position: relative;
          }
          
          .section-content .k-grid-content tr:active,
          .k-grid-content tr:active {
            transform: translateY(0);
          }
          
          /* 테이블 전체 스타일 */
          .section-content .k-grid,
          .k-grid {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          }
          
          /* 테이블 스크롤 개선 */
          .section-content .k-grid-container,
          .k-grid-container {
            overflow-x: auto;
            scrollbar-width: thin;
          }
          
          .section-content .k-grid-container::-webkit-scrollbar,
          .k-grid-container::-webkit-scrollbar {
            height: 6px;
          }
          
          .section-content .k-grid-container::-webkit-scrollbar-track,
          .k-grid-container::-webkit-scrollbar-track {
            background: #f1f3f9;
            border-radius: 3px;
          }
          
          .section-content .k-grid-container::-webkit-scrollbar-thumb,
          .k-grid-container::-webkit-scrollbar-thumb {
            background: #b0c4de;
            border-radius: 3px;
          }
          
          .section-content .k-grid-container::-webkit-scrollbar-thumb:hover,
          .k-grid-container::-webkit-scrollbar-thumb:hover {
            background: #8aa6c8;
          }
          
          /* 명령 버튼 영역 */
          .k-command-cell {
            background-color: rgba(249, 250, 251, 0.7);
          }
          
          /* 버튼 스타일 개선 */
          .section-content .k-button,
          .k-button {
            border-radius: 8px;
            font-weight: 500;
            transition: all 0.25s ease;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
            letter-spacing: 0.3px;
          }
          
          .section-content .k-button:hover,
          .k-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
          }
          
          .section-content .k-button:active,
          .k-button:active {
            transform: translateY(0);
            box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
          }
          
          .section-content .k-button.k-primary,
          .k-button.k-primary {
            background: linear-gradient(45deg, #1976d2, #2196f3);
          }
          
          .section-content .k-button.k-primary:hover,
          .k-button.k-primary:hover {
            background: linear-gradient(45deg, #1565c0, #1976d2);
          }
          
          /* 반응형 디자인 */
          @media (max-width: 992px) {
            .treatment-layout {
              flex-direction: column;
            }
            
            .column-left, .column-right {
              width: 100%;
            }
          }
          
          @media (max-width: 768px) {
            .treatment-container {
              padding: 8px;
            }
            
            .section-header {
              padding: 12px 16px;
            }
            
            .section-content {
              padding: 16px;
            }
            
            .k-grid-content td {
              padding: 10px 8px;
              font-size: 13px;
            }
          }
        `}
      </style>
	  </>
  );
}