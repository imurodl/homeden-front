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
            id: index,
            video_info: (data?.video_info === "" || !data?.video_info) ? [] : JSON.parse(data?.video_info),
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
            id: index,
            video_info: (data?.video_info === "" || !data?.video_info) ? [] : JSON.parse(data?.video_info),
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

  console.log("totalOptionList",totalOptionList);


  React.useEffect(() => {
    console.log("totalItemList",totalItemList,selectedItem);
    //갱신 후 기존 선택 아이템 조회
    if(selectedItem){
      const item = totalItemList.find((item) => item.code === selectedItem.code);
      console.log("item",item);
      if(item){
        setSelectedItem(item);
      }
    }
  }, [totalItemList]); 

   React.useEffect(() => {
    console.log("selectedItem",selectedItem);
  }, [selectedItem]);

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
      queryClient.invalidateQueries({ queryKey: [`treatmentitemlist`,selectHospitalId] }); //요청 리스트 무효화하고 다시 조회
      queryClient.invalidateQueries({ queryKey: [`treatmentoptionlist`,selectHospitalId] }); //요청 리스트 무효화하고 다시 조회
    } else {
      setMsg({visible: true,title:"항목 수정",msg:data?.message});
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
      setMsg({visible: true,title:"항목 수정",msg:data?.message});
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
      
      <CardBody className='d-flex flex-row p-0 m-0'>   
        
        <div className='d-flex flex-column m-1'> 
          {/* 치료 항목 리스트 조회 */}
          <TreatmentItems {...TreatmentProps} addEnable={false} editEnable={false}/>
          {/* 치료 항목(옵션) 부가 정보  */}    
          <TreatmentOptions {...TreatmentProps} addEnable={false} editEnable={true} onlyEditCommand={true}/> 
        </div>

        <div className='m-1'> 
          {/* 치료 관련 데이터 정보 */}
          <TreatmentInfo {...TreatmentProps}/>
        </div> 

      </CardBody>

	  </>
  );
}