import * as React from 'react';
import { Window } from '@progress/kendo-react-dialogs';
import { EditorUtils } from '@progress/kendo-react-editor';
import {
  Card,
  CardHeader,
  CardTitle,
	CardSubtitle,
  CardBody,
	CardActions
} from "@progress/kendo-react-layout";
import { InputPrefix, TextArea } from '@progress/kendo-react-inputs';
import { SvgIcon } from '@progress/kendo-react-common';
import { questionCircleIcon, starIcon, starOutlineIcon } from '@progress/kendo-svg-icons';
import { Button } from '@progress/kendo-react-buttons';
import { useQueryClient } from '@tanstack/react-query';
import { useGet, usePut, getFormatDate, FullLoading } from 'libs';
import { MessageDialog } from 'components/common/MessageDialog';
import { Checkup2DrawBoard } from './Checkup2DrawBoard'
import { EditorCustom2 } from 'components/common/EditorCustom2';

import { report2StatusDef, memberTypeDef, emptyExtInfo, emptyImage, defaultAvatar  } from 'data/defineDatas'

const IMAGE_PANEL = [
	{ size: '200px', collapsible: false, resizable: false},
  {},

];
const IMAGE_PANEL_HEIGHT = "500px";



export const Checkup2EditPanel = (props) => {
	const {reportId, data, setData} = props;
	const queryClient = useQueryClient();
	const [msg, setMsg] = React.useState({visible:false});  //에러 메시지 다이얼로그 상태
	const [windowSize, setWindowSize ] = React.useState({width:window.innerWidth*0.9, height:window.innerHeight*0.9});
	const [imageList, setImageList] = React.useState([]);
	const editorRef = React.createRef();

	/* 문의 데이터 조회 */
	const { data: data1, isLoading, refetch } = useGet(`/v1/member/checkup-report2/detail/${reportId}`,
	[`getCheckup2ReportDetail`,reportId],
	0,
	!!reportId && data?.visible, // visible일 때만 실행
	false
	);
	const reportData = React.useMemo( 
    () => {
      if(!data1) {
        return {};
      }
      if(data1?.success) {
				console.log("data1",data1);
        if(data1?.code === "0000" && data1?.data) {   
             const newData = {
							...data1?.data,
							patient_name: (!data1?.data?.patient_name || data1?.data?.patient_name === "") ? "____ " : data1?.data?.patient_name,
							age: (!data1?.data?.age || data1?.data?.age === "") ? "____ " : data1?.data?.age,
							phone_number: (!data1?.data?.phone_number || data1?.data?.phone_number === "") ? "____" : data1?.data?.phone_number,
							satisfaction: data1?.data?.satisfaction ? data1?.data?.satisfaction : 0,
							status_text: report2StatusDef[data1?.data?.status], 
							updated: getFormatDate(data1?.data?.updated,"yyyy/MM/dd"),
							created:getFormatDate(data1?.data?.created,"yyyy/MM/dd"),
							checkup_image: (data1?.data?.checkup_image === "" || !data1?.data?.checkup_image) ? {} : JSON.parse(data1?.data?.checkup_image),
							answer: (data1?.data?.answer === "" || !data1?.data?.answer) ? {} : JSON.parse(data1?.data?.answer) 
							 }
            return {...newData};
        }
      } else {
        setMsg({visible: true,title:"검진 데이터 조회",msg:data?.message});
      }
      return {};         
  }, [data1]);

	// 컴포넌트 mount 시 refetch
  React.useEffect(() => {
    if (reportId && data?.visible) {
      refetch();
    }
  }, [data?.visible, reportId, refetch]);



	/* 검진 데이터 항목 수정  */
	const { mutate: updateCheckup2Report} = usePut([`updateCheckup2Report`], [], 0, 
		(data) => onSuccess(data), 
		(error) => setMsg({visible: true, title:`항목 수정`,msg:`항목 수정에 실패했습니다`})
	);
	const onSuccess = (data) => {
		if(data?.success) {
			setMsg({visible: true,title:"검진 수정",msg:"검진 수정에 성공했습니다", isSuccess:true});
			queryClient.invalidateQueries({ queryKey: [`Checkup2ReportList`] }); //요청 리스트 무효화하고 다시 조회

			setData({visible:false, data:null});//모달 닫기
		} else {
			setMsg({visible: true,title:"항목 수정",msg:data?.message});
			setData({visible:false, data:null});//모달 닫기
		}
	}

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


	/* 답변 저장 */
	const saveAnswer = () => {
    if (editorRef.current ) {
      const view = editorRef.current.view;
      if (view) {
        const html = EditorUtils.getHtml(view.state);
				const body = {
					answer: JSON.stringify({content:html}),
				}

				updateCheckup2Report({url:`/v1/member/checkup-report2/answer/${reportData?.id}`,body:body});
      }
    }
  }
	/* 별점 렌더링 */
	const renderStars = () => {
		const stars = [];
		for (let i = 0; i < 5; i++) {
			if(i < reportData?.satisfaction) {
				stars.push(<SvgIcon icon={starIcon} style={{color: '#ffce2a'}} key={i} />);
			} else {
				stars.push(<SvgIcon icon={starOutlineIcon} key={i} />);
			}
		}	
		return stars;	
	}


	if(isLoading) {
    return (
      <FullLoading />
    );
  }


	 return (
		<>
		<MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
			{data?.visible && (
				<Window 
					className='image-window'
					draggable={true}
					title={`치아 상담 문의 (${reportData?.status_text})`} 
					onClose={()=>setData({visible:false, data:null})} 
					width={windowSize?.width??350} height={windowSize?.height??800}
				>
						<div className={'k-card-list'}>
							{/* 문의 내용 */}
							<Card className='my-2' style={{width: '95%'}} type="warning">
								<CardHeader className="trans-card-header" style={{borderColor: `var(--kendo-color-border)`}}>
								<CardTitle className='text-break'><b>{reportData?.title}</b></CardTitle>
								<div className='d-flex flex-wrap justify-content-between'>
									<span>{`이름: ${reportData?.patient_name}(나이: ${reportData?.age}) 연락처( ${reportData?.phone_number})`}</span>
									<span>{`등록일: ${reportData?.created}`}</span>
								</div>
									
								</CardHeader>
								<CardBody className='d-flex flex-wrap justify-content-start'> 
									{/* 질문 내용 */}
									<TextArea 
										className='my-1' 
										autoFocus={false} 
										defaultValue={reportData?.question}
										readOnly={true} 
										autoSize={true} 
										rows={3} 
										style={{width: "100%"}} 
										prefix={()=>
											<InputPrefix className='pl-3 d-flex flex-row justify-content-start' orientation="horizontal" style={{backgroundColor: 'var(--warning)', width: `130px`}}>
												<b>상담 내용</b>
											</InputPrefix>}
									/>
									{
										(reportData?.review && reportData?.review !== "") && (
											<>
												<TextArea 
													className='my-1 d-flex flex-wrap justify-content-center' 
													autoFocus={false} 
													defaultValue={reportData?.review}
													readOnly={true} 
													autoSize={true} 
													rows={3} 
													style={{width: "100%"}} 
													prefix={()=>
														<InputPrefix className='pl-3 d-flex flex-column justify-content-center align-items-start' orientation="horizontal" style={{backgroundColor: 'var(--success)', width: `130px`}}>
															<b>리뷰</b>
															<span className="reviews">
															{renderStars()} <span className="text-info">{reportData?.satisfaction}/{5}</span>
															</span>	
														</InputPrefix>}
												/>	
	
											</>
										)

									}

									{/* 문의 첨부 이미지 */}
									<Checkup2DrawBoard 
										panes={IMAGE_PANEL} 
										panelOrientation={"horizontal"} 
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
											data={reportData?.answer?.content} 
											editable={true}
											showSaveButton={false}
											onSave={saveAnswer} 
											resizable={true}
										/> 
									</CardBody>
									<CardActions layout="end" style={{ padding: '10px' }}>
										<Button type="button" fillMode="solid" themeColor="primary" onClick={saveAnswer}>저장</Button>
										<Button type="button" fillMode="solid" themeColor="secondary" onClick={()=>setData({visible:false, data:null})}>취소</Button>
									</CardActions>
							</Card>
						</div>
	  		</Window>
		)}
		<style>
			{`
				.image-window {
						> .k-window-titlebar {
							background-color: var(--kendo-color-primary-hover);
							color: white;
						}
					}					
				.scroll-view {
					.k-svg-icon > svg {
						color: var(--kendo-color-primary);
					}
				}
			`}
		</style>
		</>
	 )
  }