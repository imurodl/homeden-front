/**
 * TreatmentInfo
 *-------------------------------------------------------------------------------------------
 * TreatmentInfo 
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  CardActions,
  CardFooter,
} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { EditorCustom2 } from 'components/common/EditorCustom2';
import { MessageDialog } from 'components/common/MessageDialog';
import { isEmptyObject, useSelectHospitalIdStore } from 'libs';
import { CommonImageListPanel } from '../report3/CommonImageListPanel';
import { TextBox } from '@progress/kendo-react-inputs';
import { InputPrefix, InputSeparator, InputSuffix } from '@progress/kendo-react-inputs';
import { letterSpaceIcon } from '@progress/kendo-svg-icons';
import { SvgIcon } from '@progress/kendo-react-common';
import { YoutubePlayer } from '../common/YoutubePlayer';



/* 치료 항목 리스트 정보 */
export const TreatmentInfo = (props) => {
  const {selectedItem, setSelectedItem, totalItemList, totalOptionList, updateItem,adminMode} = props;
  const [msg, setMsg] = React.useState({visible:false});
  const {selectHospitalId} = useSelectHospitalIdStore(state => state);	//선택 작업 의료기관
  const [videoUrl, setVideoUrl] = React.useState(selectedItem?.video_info || '');

  /* selectedItem이 변경될 때 videoUrl 업데이트 */
  React.useEffect(() => {
    setVideoUrl(selectedItem?.video_info || '');
  }, [selectedItem]);

  /* 치료 설명 저장 */
  const saveInfo = (htmlContent) => {
    
	 const trimContent = htmlContent.replace(/<p>|<\/p>/g, '').trim();
	 
      if(adminMode) {
        const body = {
		  ai_key: selectedItem?.ai_key,
          default_option_code: selectedItem?.default_option_code,
          name: selectedItem?.name,
          type: selectedItem?.type,
          info: (trimContent === "") ? null : JSON.stringify({content: htmlContent}), //변경 대상
          image_info: JSON.stringify(selectedItem?.image_info),
          video_info: selectedItem?.video_info,
        }
        updateItem({url:`/v1/admin/checkup-report3/treatment-item/${selectedItem?.code}`,body:body});
      } else {
        const body = {
          default_option_code: selectedItem?.default_option_code, //변경 대상
          hospital_id: selectHospitalId, //
          item_code: selectedItem?.code,
          info: (trimContent === "") ? null : JSON.stringify({content: htmlContent}), //변경 대상
          image_info: JSON.stringify(selectedItem?.image_info),
          video_info: selectedItem?.video_info,
        }
        updateItem({url:`/v1/dentist/checkup-report3/hospital-treatment-item/${selectedItem?.code}`,body:body});
      }
    
  }


  /* 치료 사례 이미지 변경 */
  const changeImages = (images) => {
    if(adminMode) {
      const body = {
		ai_key: selectedItem?.ai_key,
        default_option_code: selectedItem?.default_option_code,
        name: selectedItem?.name,
        type: selectedItem?.type,
        info: JSON.stringify({content: selectedItem?.info?.content}),
        image_info: (isEmptyObject(images) || images.length === 0) ? null : JSON.stringify(images), //변경 대상
        video_info: selectedItem?.video_info,
      }
      updateItem({url:`/v1/admin/checkup-report3/treatment-item/${selectedItem?.code}`,body:body});
    } else {
      const body = {
        default_option_code: selectedItem?.default_option_code, //변경 대상
        hospital_id: selectHospitalId, //
        item_code: selectedItem?.code, //
        info: JSON.stringify({content: selectedItem?.info?.content}),
        image_info: (isEmptyObject(images) || images.length === 0) ? null : JSON.stringify(images), //변경 대상
        video_info: selectedItem?.video_info,
      }
      updateItem({url:`/v1/dentist/checkup-report3/hospital-treatment-item/${selectedItem?.code}`,body:body});
    }
  }

  /* 치료 관련 동영상 텍스트 변경 */
  const handleChange = (e) => {
    setVideoUrl(e?.value);
  }

  /* 치료 관련 동영상 링크 저장 */
  const saveVideoUrl = () => {
    
    if(adminMode) {
      const body = {
		ai_key: selectedItem?.ai_key,
        default_option_code: selectedItem?.default_option_code,
        name: selectedItem?.name,
        type: selectedItem?.type,
        info: JSON.stringify({content: selectedItem?.info?.content}),
        image_info: JSON.stringify(selectedItem?.image_info), //변경 대상
        video_info: (isEmptyObject(videoUrl) || videoUrl === "") ? null : videoUrl, //변경 대상
      }
      updateItem({url:`/v1/admin/checkup-report3/treatment-item/${selectedItem?.code}`,body:body});
    } else {
      const body = {
        default_option_code: selectedItem?.default_option_code, //변경 대상
        hospital_id: selectHospitalId, //
        item_code: selectedItem?.code, //
        info: JSON.stringify({content: selectedItem?.info?.content}),
        image_info: JSON.stringify(selectedItem?.image_info), //변경 대상
        video_info: (isEmptyObject(videoUrl) || videoUrl === "") ? null : videoUrl, //변경 대상
      }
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
                  <EditorCustom2 
                    data={selectedItem?.info?.content}
                    resizable={true}
                    height={"430px"}
                    resize={'vertical'}
                    editable={true}
                    hideToolBar={false}
                    showSaveButton={true}
                    onSave={saveInfo}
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
              </Card>

              {/* 치료 사례 파일  */}
              <Card className='my-1' style={{width: "100%"}}>
              <CardHeader>
                <CardTitle>치료 사례 이미지</CardTitle>
              </CardHeader>
              <CardBody className='pt-0'>
                {/* 이미지 리스트 */}
                <CommonImageListPanel 
                  images={selectedItem?.image_info??[]} 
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
              
               {/* 치료 관련 동영상 링크  */}
               <Card className='my-1' style={{width: "100%"}}>
                <CardHeader>
                  <CardTitle>치료 관련 동영상 링크</CardTitle>
                </CardHeader>
                <CardBody className='pt-0'>

                   <TextBox 
                    className='my-2'
                    value={videoUrl || ''} 
                    onChange={handleChange} 
                    placeholder="YouTube 영상 ID 또는 URL을 입력하세요" 
                    prefix={() => 
                      <>
                        <InputPrefix className='mx-3 text-dark' style={{backgroundColor: "var(--light)"}}>
                          Youtube URL
                        </InputPrefix>
                        <InputSeparator />
                      </>} 
                      suffix={() => 
                        <>
                          <InputSuffix>
                            <Button disabled={false} themeColor='primary' fillMode={"solid"} rounded={null} onClick={saveVideoUrl}>
                              저장
                            </Button>
                          </InputSuffix>
                        </>
                      } 
                      style={{
                        width: 600
                      }} 
                   />

                   <YoutubePlayer videoId={videoUrl} width={600} height={300} />


                </CardBody>
               </Card>
              
              </>




            ) : (
              <>
              <div className='text-center'><h5>선택한 치료 항목이 없습니다.</h5></div>
              </>
            )
          }          


        </CardBody>
      </Card>

    </div>     
  );
}