/**
 * Report2Panel
 *-------------------------------------------------------------------------------------------
 * 비대면 문의 내부 판넬
 *-------------------------------------------------------------------------------------------
 */
 import React from 'react';
 import Enumerable from "linq";
 import { useLocalization } from '@progress/kendo-react-intl';
 import { EditorUtils } from '@progress/kendo-react-editor';
 import {
  Card,
  CardHeader,
  CardTitle,
	CardSubtitle,
  CardBody,
  CardFooter,
	CardActions,
	Avatar 
} from "@progress/kendo-react-layout";
import { SvgIcon } from '@progress/kendo-react-common';
import { questionCircleIcon } from '@progress/kendo-svg-icons';
import { Editor, EditorTools } from '@progress/kendo-react-editor';
import { InputPrefix, TextArea } from '@progress/kendo-react-inputs';
import { Button } from '@progress/kendo-react-buttons';
import { useQueryClient } from '@tanstack/react-query';
import { 
  useLoginInfoStore,
  setHospitalData,
  isEmptyObject,
  Loading
 } from 'libs';

 import { defaultAvatar} from 'data/defineDatas'
 import { MessageDialog } from 'components/common/MessageDialog';
 import { CheckupDrawBoard } from 'components/draw/CheckupDrawBoard';
 import { EditorCustom2 } from 'components/common/EditorCustom2';
 import { Checkup3DrawBoard } from 'components/report3/Checkup3DrawBoard'

const IMAGE_PANE = [
  {},
	{ size: '130px', collapsible: false, resizable: false},

];
const IMAGE_PANEL_HEIGHT = "600px";


 export const Report2Panel = (props) => {
  const {dataItem} = props;
  const queryClient = useQueryClient();
  const localizationService = useLocalization();
  const {loginInfo} = useLoginInfoStore();                //로그인정보
  const [msg, setMsg] = React.useState({visible:false});  //에러 메시지 다이얼로그 상태
  const [selectImage, setSelectImage] = React.useState({name:"maxilla",url:dataItem?.checkup_image?.maxilla});
  const [reportData, setReportData] = React.useState(dataItem);
  const [imageList, setImageList] = React.useState([]);

  const editorRef = React.createRef();

  /* 체크업 이미지 리스트 만들기 */
  const convertCheckupImageList = (images) => {
    const newImageList = Object.entries(images??{})
      .filter(([_, value]) => value && Object.keys(value).length > 0)
      .map(([key, value]) => ({
        file_id: value?.file_id ?? 0,
        filename: key,
        size: value?.size ?? "",
        file_url: value?.file_url ?? "",
        image_type: "notEmpty"
      }));
    return newImageList;
  }

  /* 체크업 이미지 리스트 만들기 */
  React.useEffect(()=>{
    setImageList(convertCheckupImageList(reportData?.checkup_image));
  },[reportData?.checkup_image]);

	const changeSelectImage = React.useCallback(
		(key,value) => {
			setSelectImage({name:key,url:value});
	},[setSelectImage]);

  const changeAiData = (newData) => {
    setReportData({...reportData, ai_report: newData});
  }

  const saveAnswer = () => {
    console.log("editorRef",editorRef);
    if (editorRef.current ) {
      const view = editorRef.current.view;
      if (view) {
        const html = EditorUtils.getHtml(view.state);
        console.log("html",html);
        //setReportData({...reportData, answer: html});
      }
    }

  }
  console.log("imageList",imageList);

  return (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: true})}/>
     
      <div className={'k-card-list'}>
        {/* 문의 내용 */}
        <Card className='my-2' style={{width: '95%'}} type="warning">
          <CardHeader className="d-flex flex-row trans-card-header" style={{borderColor: `var(--kendo-color-border)`}}>
            <CardTitle><h4>문의 내용</h4></CardTitle>
          </CardHeader>
          <CardBody className='d-flex flex-wrap justify-content-start'> 
            {/* 문의 첨부 이미지 
            <CheckupDrawBoard 
              panes={panes} 
              panelOrientation={"vertical"} 
              images={reportData?.checkup_image??{}}
              data={reportData?.ai_report} 
              editMode={false} 
              onChangeCheckkupData={changeAiData} 
              boardWidth={"100%"} boardHeight={"630px"}
            />*/}

            <Checkup3DrawBoard 
              panes={IMAGE_PANE} 
              panelOrientation={"vertical"} 
              drawEditMode={true} 
              imageListEditMode={false} 
              showZoomEnable={false}
              images={imageList}
              boardWidth={"100%"} 
              boardHeight={IMAGE_PANEL_HEIGHT}
              imagePath={""}
              imageSizeHeightBase={true} //넓이기준
              drawDataMode={true}
            />

            {/* 질문 내용 */}
            <TextArea 
              className='my-4' 
              autoFocus={false} 
              //maxLength={500} 
              defaultValue={reportData?.question}
              //value={reportData?.question} 
              readOnly={true} 
              autoSize={true} 
              rows={3} 
              style={{width: "100%"}} 
              prefix={()=>
                <InputPrefix className='text-center' orientation="horizontal" style={{backgroundColor: 'var(--warning)', width: `50px`}}>
                  <SvgIcon icon={questionCircleIcon} />
                </InputPrefix>}
            />
          </CardBody>
        </Card>
        {/* 답변하기 */}
        <Card className='my-2' style={{width: '95%'}} type="success">
            <CardHeader className="trans-card-header" style={{borderColor: `var(--kendo-color-border)`}}>
              <CardTitle><h4>답변하기</h4></CardTitle>
            </CardHeader>
            <CardBody className='d-flex flex-wrap justify-content-start'> 
              {/* 답변 이미지 & 답변 내용 */}
              <EditorCustom2 
                ref={editorRef}
                data={reportData?.answer} 
                editable={true}
                showSaveButton={false}
                onSave={saveAnswer} 
              /> 
            </CardBody>
            <CardActions layout="end" style={{ padding: '10px' }}>
              <Button type="button" fillMode="solid" themeColor="primary" onClick={saveAnswer}>저장</Button>
              <Button type="button" fillMode="solid" themeColor="secondary">취소</Button>
            </CardActions>
        </Card>
      </div>
      
    </>
  );
 }