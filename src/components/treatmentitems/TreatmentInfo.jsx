/**
 * TreatmentInfo
 *-------------------------------------------------------------------------------------------
 * TreatmentInfo 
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
import { EditorUtils } from '@progress/kendo-react-editor';
import { EditorCustom } from 'components/common/EditorCustom';
import { MessageDialog } from 'components/common/MessageDialog';
import { isEmptyObject,useSelectHospitalIdStore } from 'libs';
import { ImageListPanel } from 'components/common/ImageListPanel';

const constraints = {
  maxHeight: 1000,
  maxWidth: 1000,
  minWidth: 555,
  minHeight: 600
};

/* 치료 항목 리스트 정보 */
export const TreatmentInfo = (props) => {
  const {selectedItem, setSelectedItem, totalItemList, totalOptionList, updateItem,adminMode} = props;
  const localizationService = useLocalization();
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({visible:false});
  const {selectHospitalId} = useSelectHospitalIdStore(state => state);	//선택 작업 의료기관
  const editorRef = React.createRef();


  /* 선택 치료아이템의  설명 내용 설정 */
  React.useEffect(() => {
    setHtml(selectedItem?.info?.content??" ");
  }, [selectedItem]);

  /* 치료 설명 편집기 내용 가져오기 */
  const getHtml = () => {
    if (editorRef.current) {
      const view = editorRef.current.view;
      if (view) {
        return EditorUtils.getHtml(view.state);
      }
    }
  };

  /* 치료 설명 편집기 내용 설정 */
  const setHtml = (content) => {
    if (editorRef.current) {
      const view = editorRef.current.view;
      if (view && content) {
        EditorUtils.setHtml(view, content);
      }
    }
  };

  /* 치료 설명 저장 */
  const saveInfo = () => {
    const htmlContent = getHtml();
    console.log("saveInfo selectedItem",selectedItem);
    if (htmlContent !== "") {

      if(adminMode) {
        const body = {
          default_option_code: selectedItem?.default_option_code,
          name: selectedItem?.name,
          type: selectedItem?.type,
          info: JSON.stringify({content: htmlContent}), //변경 대상
          image_info: JSON.stringify(selectedItem?.image_info),
          //video_info: JSON.stringify(selectedItem?.video_info),
        }
        updateItem({url:`/v1/admin/checkup-report3/treatment-item/${selectedItem?.code}`,body:body});
      } else {
        const body = {
          default_option_code: selectedItem?.default_option_code, //변경 대상
          hospital_id: selectHospitalId, //
          item_code: selectedItem?.code,
          info: JSON.stringify({content: htmlContent}), //변경 대상
          image_info: JSON.stringify(selectedItem?.image_info),
          //video_info: JSON.stringify(selectedItem?.video_info),
        }
        updateItem({url:`/v1/dentist/checkup-report3/hospital-treatment-item/${selectedItem?.code}`,body:body});
      }
    }

  }

  /* 치료 사례 이미지 변경 */
  const changeImages = (images) => {
    if(adminMode) {
      const body = {
        default_option_code: selectedItem?.default_option_code,
        name: selectedItem?.name,
        type: selectedItem?.type,
        info: JSON.stringify({content: selectedItem?.info?.content}),
        image_info: JSON.stringify(images), //변경 대상
        //video_info: JSON.stringify(selectedItem?.video_info),
      }
      updateItem({url:`/v1/admin/checkup-report3/treatment-item/${selectedItem?.code}`,body:body});
    } else {
      const body = {
        default_option_code: selectedItem?.default_option_code, //변경 대상
        hospital_id: selectHospitalId, //
        item_code: selectedItem?.code, //
        info: JSON.stringify({content: selectedItem?.info?.content}),
        image_info: JSON.stringify(images), //변경 대상
        //video_info: JSON.stringify(selectedItem?.video_info),
      }
      console.log("changeImages body",body);

      updateItem({url:`/v1/dentist/checkup-report3/hospital-treatment-item/${selectedItem?.code}`,body:body});
    }
  }

 

  //return selectedItem && selectedItem?.id !== null && (
  return (
    <div>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
      {/* 치료 부가 정보  */}
      <Card className='my-2' style={{width: "1000px"}}>
        <CardHeader style={{backgroundColor: "var(--light) !important"}}>
          <CardTitle>{selectedItem?.name??""} 치료 정보</CardTitle>
        </CardHeader>
        <CardBody className='d-flex flex-wrap justify-content-start'>
          
          {
            (selectedItem && selectedItem?.id !== null) ? (
              <>
              {/* 치료 부가 정보 편집기  */}
              <Card className='my-1'>
              <CardHeader>
                <CardTitle>치료 설명</CardTitle>
              </CardHeader>
              <CardBody className='pt-0'>
              <EditorCustom 
                ref={editorRef}
                resizable={true}
                height={"400px"}
                resize={'vertical'}
                constraints={
                  {
                    maxHeight: 1000,
                    maxWidth: 1000,
                    minWidth: 555,
                    minHeight: 250
                  }
                }
              /> 
              </CardBody>
              <CardActions layout="end" style={{ padding: '10px' }}>
                <Button type="button" fillMode="solid" themeColor="primary" onClick={saveInfo}>저장</Button>
              </CardActions>
              </Card>

              {/* 치료 사례 파일  */}
              <Card className='my-1' style={{width: "100%"}}>
              <CardHeader>
                <CardTitle>치료 사례 이미지</CardTitle>
              </CardHeader>
              <CardBody className='pt-0'>
                {/* 이미지 리스트 */}
                <ImageListPanel 
                  images={selectedItem?.image_info??[]} 
                  data={selectedItem??null} 
                  //badgeTitle={"AI"} 
                  orientation={"horizontal"} 
                  overflow={"auto"} hAlign={'start'} vAlign={"top"} 
                  layoutWidth={"100%"} layoutHeight={"180px"} 
                  imageWidth={"auto"} imageHeight={"160px"} 
                  imagePath={"public/treatmentcase"}
                  onChangeImages={changeImages}
                  editMode={true}
                />
                </CardBody>
                </Card>
              </>
            ) : (
              <dev><h5>선택한 치료 항목이 없습니다.</h5></dev>
            )
          }          


        </CardBody>
      </Card>

    </div>     
  );
}