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
import { questionCircleIcon, starIcon, starOutlineIcon, imageIcon, xIcon } from '@progress/kendo-svg-icons';
import { Button, ButtonGroup } from '@progress/kendo-react-buttons';
import { Upload } from '@progress/kendo-react-upload';
import { useQueryClient } from '@tanstack/react-query';
import { useGet, usePut, getFormatDate, FullLoading } from 'libs';
import { MessageDialog } from 'components/common/MessageDialog';
import { Checkup2DrawBoard } from './Checkup2DrawBoard'
import { EditorCustom2 } from 'components/common/EditorCustom2';
import { getImageType,updateImage,resizeFile } from 'libs'; //추가



import { report2StatusDef, memberTypeDef, emptyExtInfo, emptyImage, defaultAvatar  } from 'data/defineDatas'
import '../../styles/common-components.scss';

const IMAGE_PANEL = [
	{ size: '200px', collapsible: false, resizable: false},
  {},
];
const IMAGE_PANEL_HEIGHT = "500px";
const THUMBNAIL_PANEL_HEIGHT = "120px";

export const Checkup2EditPanel = (props) => {
	const {reportId, data, setData} = props;
	const queryClient = useQueryClient();
	const [msg, setMsg] = React.useState({visible:false});  //에러 메시지 다이얼로그 상태
	const [windowSize, setWindowSize ] = React.useState({width:window.innerWidth*0.8, height:window.innerHeight*0.9});
	const [imageList, setImageList] = React.useState([]);		//환자 첨부 이미지
	const [additionalImageList, setAdditionalImageList] = React.useState([]);	//추가 이미지
	const [selectedImage, setSelectedImage] = React.useState(null);
	const [answerImages, setAnswerImages] = React.useState([]);
	const [screenWidth, setScreenWidth] = React.useState(window.innerWidth);
	const editorRef = React.createRef();
	const fileInputRef = React.createRef();

	// 화면이 작은지 여부 계산
	const isSmallScreen = React.useMemo(() => screenWidth <= 992, [screenWidth]);

	/* 화면 크기 변경 감지 */
	React.useEffect(() => {
		const handleResize = () => {
			setWindowSize({
				width: window.innerWidth > 992 ? window.innerWidth*0.8 : window.innerWidth*0.95,
				height: window.innerHeight*0.9
			});
			setScreenWidth(window.innerWidth);
		};

		window.addEventListener('resize', handleResize);
		
		// 컴포넌트 마운트 시 한 번 실행
		handleResize();
		
		return () => {
			window.removeEventListener('resize', handleResize);
		};
	}, []);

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
							additional_image: (data1?.data?.additional_image === "" || !data1?.data?.additional_image) ? [] : JSON.parse(data1?.data?.additional_image),
							answer: (data1?.data?.answer === "" || !data1?.data?.answer) ? {} : JSON.parse(data1?.data?.answer) 
							 }
            return {...newData};
        }
      } else {
        setMsg({visible: true,title:"검진 데이터 조회",msg:data?.message});
      }
      return {};         
  }, [data1]);


console.log("reportData",reportData);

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
			queryClient.invalidateQueries({ queryKey: [`getCheckup2ReportDetail`] }); //요청 리스트 무효화하고 다시 조회


			//setData({visible:false, data:null});//모달 닫기
		} else {
			setMsg({visible: true,title:"항목 수정",msg:data?.message});
			//setData({visible:false, data:null});//모달 닫기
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
		const images = convertCheckupImageList(reportData?.checkup_image);
		setImageList(images);
		// 첫 번째 이미지를 기본 선택
		if(images.length > 0 && !selectedImage) {
			setSelectedImage(images[0]);
		}
	},[reportData?.checkup_image]);

	/* 답변 이미지 삭제 핸들러 */
	const handleAnswerImageDelete = (imageId) => {
		setAnswerImages(prev => prev.filter(img => img.id !== imageId));
	}

	/* 답변 이미지 업로드 핸들러 */
	const handleAnswerImageUpload = (event) => {
		const files = event.target.files;
		if (files && files.length > 0) {
			const newImages = Array.from(files).map(file => ({
				id: Math.random().toString(36).substr(2, 9),
				file: file,
				name: file.name,
				preview: URL.createObjectURL(file),
				size: (file.size / 1024).toFixed(2) + ' KB'
			}));
			
			setAnswerImages(prev => [...prev, ...newImages]);
		}
	}







	/**
	 * 추가이미지는 S3에 저장하고 파일아이디를 받아서 추가
	 * DB를 수정하고 다시 받아서 (S3URL) 랜더링
	 * --------------------------------------------------------------------------/
	
	/* 에러 메시지 출력 */
	const setError = (message) => {
		alert(message);
		return;	
	}
	/* 추가 이미지 리스트 만들기 (추가) */
	React.useEffect(()=>{
		if(reportData?.additional_image) {
			setAdditionalImageList(reportData?.additional_image);
		}
	},[reportData?.additional_image]);

	console.log("additionalImageList",additionalImageList);

	const onUploadImage = async (image,prefix) => {
		//로컬에서 파일 변경한 경우만 업로드
		if(getImageType(image?.file_url) === "base64url") {
			const fileId = await updateImage(image?.file_url, image?.filename, prefix??"common", setError);//변경
			console.log("fileId",fileId);

			setAdditionalImageList(prev => [...prev, {...image, file_id:fileId}]);
			//handleAdditionalImageAdd({file_id:fileId});//DB적용
		} 
	}

	/* 추가 이미지 업로드 핸들러 */
	const handleAddImageUpload = async (e) => {
		
			e.preventDefault();
			const file = e.target.files?.[0];
			if (!file) {
				alert("파일이 없습니다.");
				return;
			}

			/* 이미지 리사이즈 필요한 경우
			const resizedFile = await resizeFile(file, resizeWidth, resizeHeight, resizeImageType, resizeImageQuality, resizeRotation, resizeOutputType);
			const newImage = {
				file: file,
				filename: file.name,
				file_url: resizedFile,
				size: file.size
			};
			//S3 업로드 (/report2/additional_image 경로에)
			onUploadImage(newImage,"/report2/additional_image");  */   


			/* 이미지 리사이즈 필요 없는 경우 */
			const fileReader = new FileReader();
				fileReader.readAsDataURL(file);
				fileReader.onload = () => {   
					const newImage = {
						file: file,
						filename: file.name,
						file_url: fileReader.result, //base64url
						size: file.size
					}
					//S3 업로드 (/report2/additional_image 경로에)
					onUploadImage(newImage,"/report2/additional_image");      
				};

	}


/* 추가 이미지 삭제 핸들러 */
const handleAdditionalImageDelete = (imageId) => {
	const newImageList = additionalImageList.filter(img => img.file_id !== imageId);
	setAdditionalImageList(newImageList);

	/*const body = {
		answer: JSON.stringify(reportData?.answer),
		additional_image: JSON.stringify(newImageList), //변경대상
	}
	updateCheckup2Report({url:`/v1/member/checkup-report2/answer/${reportData?.id}`,body:body});*/
}
		
/* 추가 이미지 추가 핸들러 */
const handleAdditionalImageAdd = (image) => {

	const newImageList = [...additionalImageList, image];
	console.log("newImageList",newImageList);


	const body = {
		answer: JSON.stringify(reportData?.answer),
		additional_image: JSON.stringify(newImageList), //변경대상
	}
	console.log("body",body);

	updateCheckup2Report({url:`/v1/member/checkup-report2/answer/${reportData?.id}`,body:body});
}

/* --------------------------------------------------------------------------/









	/* 이미지 업로드 버튼 클릭 핸들러 */
	const handleImageButtonClick = () => {
		if (fileInputRef.current) {
			fileInputRef.current.click();
		}
	}

	/* 컴포넌트 언마운트 시 생성된 URL 정리 */
	React.useEffect(() => {
		return () => {
			answerImages.forEach(img => {
				if (img.preview) {
					URL.revokeObjectURL(img.preview);
				}
			});
		};
	}, [answerImages]);

	/* 답변 저장 */
	const saveAnswer = () => {
    if (editorRef.current) {
      const view = editorRef.current.view;
      if (view) {
        const html = EditorUtils.getHtml(view.state);
				//additionalImageList에서 file_id 항목만 남기고 나머지 제거
				const newAdditionalImageList = additionalImageList.map(img => ({file_id:img.file_id}));
				const body = {
					answer: JSON.stringify({content:html}),
					additional_image: JSON.stringify(newAdditionalImageList), //변경대상
				}

				updateCheckup2Report({url:`/v1/member/checkup-report2/answer/${reportData?.id}`,body:body});
      }
    }
  }





	
	
	/* 에디터 데이터 안전하게 처리 */
	const getEditorContent = () => {
		try {
			// reportData?.answer?.content의 타입 확인
			console.log("Editor content type:", typeof reportData?.answer?.content);
			console.log("Editor content value:", reportData?.answer?.content);
			
			// null, undefined 체크
			if (reportData?.answer?.content === null || reportData?.answer?.content === undefined) {
				return "";
			}
			
			// 문자열 타입 체크 및 변환
			if (typeof reportData?.answer?.content === 'string') {
				return reportData.answer.content;
			} else if (typeof reportData?.answer?.content === 'object') {
				// 객체인 경우 JSON 문자열로 변환 (필요한 경우)
				return JSON.stringify(reportData.answer.content);
			}
			
			// 기타 타입은 빈 문자열 반환
			return "";
		} catch (e) {
			console.error("Editor content processing error:", e);
			return "";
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

	/* 썸네일 이미지 선택 핸들러 */
	const handleThumbnailClick = (image) => {
		setSelectedImage(image);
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
					className='modern-window checkup-panel-window'
					draggable={true}
					title={`치아 상담 문의 (${reportData?.status_text})`} 
					onClose={()=>setData({visible:false, data:null})} 
					width={windowSize.width} 
					height={windowSize.height}
					resizable={true}
					initialTop={(window.innerHeight - windowSize.height) / 2}
					initialLeft={(window.innerWidth - windowSize.width) / 2}
					minWidth={320}
					minHeight={500}
					onResize={(e) => {
						setWindowSize({
							width: e.target.width,
							height: e.target.height
						});
					}}
				>
					<div 
						style={{
							width: '100%',
							height: '100%',
							display: 'flex',
							flexDirection: isSmallScreen ? 'column' : 'row',
							gap: '20px',
							overflow: 'hidden'
						}}
					>
						{/* 왼쪽 섹션: 문의 내용 */}
						<div 
							style={{
								flex: '1 1 50%',
								width: isSmallScreen ? '100%' : '50%',
								overflowY: 'auto',
								paddingRight: isSmallScreen ? '0' : '10px',
								maxHeight: isSmallScreen ? '50%' : 'none'
							}}
						>
							<div className='section-card modern-card'>
								<div className='section-header modern-card-header'>
									<h3 className='mb-0'>{reportData?.title}</h3>
									<div className='patient-info'>
										<span>
											<i className="ri-user-line mr-1"></i> 
											{reportData?.patient_name} ({reportData?.age}세)
										</span>
										<span>
											<i className="ri-phone-line mr-1"></i> 
											{reportData?.phone_number}
										</span>
										<span>
											<i className="ri-calendar-line mr-1"></i> 
											{reportData?.created}
										</span>
									</div>
								</div>
								<div className='section-body'> 
									<div className='question-container'>
										<div className='question-label'>상담 내용</div>
										<div className='question-content'>{reportData?.question}</div>
									</div>
									
									{(reportData?.review && reportData?.review !== "") && (
										<div className='review-container'>
											<div className='review-label'>
												리뷰
												<div className="stars-container">
													{renderStars()} <span className="satisfaction-score">{reportData?.satisfaction}/5</span>
												</div>
											</div>
											<div className='review-content'>{reportData?.review}</div>
										</div>
									)}

									{/* 메인 이미지 뷰어 */}
									{imageList.length > 0 && (
										<div className='image-section'>
											<h4 className='image-title'>사진</h4>
											<div className='main-image-container'>
												{selectedImage && (
													<img 
														src={selectedImage.file_url} 
														alt={selectedImage.filename}
														className='main-image'
													/>
												)}
											</div>
											
											{/* 썸네일 갤러리 */}
											<div className='thumbnail-gallery'>
												{imageList.map((image, index) => (
													<div 
														key={index} 
														className={`thumbnail-item ${selectedImage && selectedImage.file_id === image.file_id ? 'active' : ''}`}
														onClick={() => handleThumbnailClick(image)}
													>
														<img 
															src={image.file_url} 
															alt={image.filename}
															className='thumbnail-image'
														/>
													</div>
												))}
											</div>
										</div>
									)}
								</div>
							</div>
						</div>

						{/* 오른쪽 섹션: 답변 */}
						<div 
							style={{
								flex: '1 1 50%',
								width: isSmallScreen ? '100%' : '50%',
								display: 'flex',
								flexDirection: 'column',
								overflow: isSmallScreen ? 'auto' : 'hidden',
								maxHeight: isSmallScreen ? '50%' : 'none'
							}}
						>
							<div className='section-card modern-card'>
								<div className='section-header modern-card-header'>
									<h3 className='mb-0'>답변하기</h3>
								</div>
								<div className='section-body answer-editor'> 
									{/* 이미지 첨부 영역 기존 코드 */}
									
									<div className='image-upload-area'>
										{/*<div className='image-upload-header'>
											<h4 className='image-upload-title'>이미지 첨부</h4>
											<Button 
												className='image-upload-button' 
												icon='image'
												onClick={handleImageButtonClick}
												themeColor="primary"
												fillMode="flat"
											>
												이미지 추가
											</Button>
											<input 
												type="file" 
												ref={fileInputRef}
												style={{ display: 'none' }} 
												accept="image/*" 
												multiple
												onChange={handleAnswerImageUpload} 
											/>
										</div>
										
										{answerImages.length > 0 && (
											<div className='uploaded-images-container'>
												{answerImages.map(img => (
													<div key={img.id} className='uploaded-image-item'>
														<div className='uploaded-image-preview'>
															<img src={img.preview} alt={img.name} />
														</div>
														<div className='uploaded-image-info'>
															<span className='uploaded-image-name' title={img.name}>
																{img.name.length > 15 ? img.name.substring(0, 12) + '...' : img.name}
															</span>
															<span className='uploaded-image-size'>{img.size}</span>
														</div>
														<Button 
															className='uploaded-image-delete' 
															themeColor="error" 
															fillMode="flat"
															size="small"
															onClick={() => handleAnswerImageDelete(img.id)}
														>
															<SvgIcon icon={xIcon} />
														</Button>
													</div>
												))}
											</div>
										)}
										*/}

										{/* 추가 이미지 첨부 영역 변경코드 */}
										<div className='image-upload-header'>
											<h4 className='image-upload-title'>이미지 첨부</h4>
											<Button 
												className='image-upload-button' 
												icon='image'
												onClick={handleImageButtonClick}
												themeColor="primary"
												fillMode="flat"
											>
												이미지 추가
											</Button>
											<input 
												type="file" 
												ref={fileInputRef}
												style={{ display: 'none' }} 
												accept="image/*" 
												multiple
												onChange={handleAddImageUpload} 
											/>
										</div>
										{/* 추가한 이미지 미리보기 영역 */}
										{additionalImageList.length > 0 && (
											<div className='uploaded-images-container'>
												{additionalImageList.map(img => (
													<div key={img.id} className='uploaded-image-item'>
														<div className='uploaded-image-preview'>
															<img src={img.file_url} alt={img.filename} />
														</div>
														<div className='uploaded-image-info'>
															<span className='uploaded-image-name' title={img.filename}>
																{img.filename.length > 15 ? img.filename.substring(0, 12) + '...' : img.filename}
															</span>
															<span className='uploaded-image-size'>{img.size}</span>
														</div>
														<Button 
															className='uploaded-image-delete' 
															themeColor="error" 
															fillMode="flat"
															size="small"
															onClick={() => handleAdditionalImageDelete(img.file_id)}
														>
															<SvgIcon icon={xIcon} />
														</Button>
													</div>
												))}
											</div>
										)}



									</div>


									
									<EditorCustom2 
										ref={editorRef}
										data={getEditorContent()} 
										editable={true}
										showSaveButton={false}
										onSave={saveAnswer} 
										resizable={true}
									/> 
								</div>
								<div className='action-buttons'>
									<Button 
										type="button" 
										className="primary-button" 
										themeColor="primary" 
										fillMode="solid" 
										onClick={saveAnswer}
									>
										저장
									</Button>
									<Button 
										type="button" 
										className="secondary-button" 
										themeColor="secondary" 
										fillMode="solid" 
										onClick={()=>setData({visible:false, data:null})}
									>
										취소
									</Button>
								</div>
							</div>
						</div>
					</div>
				</Window>
			)}
			<style>
				{`
					.modern-window {
						border-radius: 10px;
						overflow: hidden;
						box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);
					}
					
					.modern-window .k-window-titlebar {
						background-color: #2c3e50;
						color: white;
						font-weight: 500;
						font-family: 'Pretendard', sans-serif;
						padding: 12px 20px;
						letter-spacing: 0.5px;
					}
					
					.modern-window .k-window-content {
						padding: 16px;
						background-color: #f8f9fa;
					}
					
					.checkup-panel-window {
						border-radius: 10px;
						box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
						overflow: hidden;
					}
					
					.checkup-panel-window .k-window-actions .k-button {
						color: white;
					}
					
					.checkup-panel-window .k-resize-handle {
						opacity: 1;
						background-color: rgba(0, 0, 0, 0.1);
					}
					
					.modern-card {
						border-radius: 8px;
						overflow: hidden;
						border: 1px solid #e9ecef;
						box-shadow: 0 3px 10px rgba(0, 0, 0, 0.04);
					}
					
					.modern-card-header {
						background-color: #f8f9fa;
						border-bottom: 1px solid #e9ecef;
					}
					
					.split-container {
						width: 100%;
						height: 100%;
						display: flex;
						flex-direction: row;
						gap: 20px;
						overflow: hidden;
					}
					
					.left-section {
						flex: 1;
						width: 50%;
						overflow-y: auto;
						padding-right: 10px;
					}
					
					.right-section {
						flex: 1;
						width: 50%;
						display: flex;
						flex-direction: column;
						overflow: hidden;
					}
					
					/* 반응형 레이아웃 */
					@media (max-width: 992px) {
						.split-container {
							flex-direction: column;
						}
						
						.left-section, .right-section {
							flex: 1;
							width: 100%;
							overflow-y: auto;
						}
						
						.left-section {
							padding-right: 0;
							max-height: 50%;
						}
						
						.right-section {
							max-height: 50%;
						}
						
						.section-card {
							margin-bottom: 15px;
						}
					}
					
					@media (max-width: 768px) {
						.patient-info {
							flex-direction: column;
							gap: 8px;
						}
						
						.question-container, .review-container {
							flex-direction: column;
						}
						
						.question-label, .review-label {
							min-width: 100%;
							padding: 10px;
						}
						
						.main-image-container {
							height: 250px;
						}
						
						.thumbnail-item {
							width: 60px;
							height: 60px;
						}
					}
					
					.section-card {
						background: white;
						border-radius: 12px;
						box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
						overflow: hidden;
						height: 100%;
						display: flex;
						flex-direction: column;
					}
					
					.section-header {
						padding: 16px 20px;
						border-bottom: 1px solid #edf2f7;
						background-color: #f8fafc;
					}
					
					.section-header h3 {
						font-family: 'Pretendard', sans-serif;
						font-weight: 600;
						color: #2c3e50;
						font-size: 18px;
						letter-spacing: 0.5px;
					}
					
					.section-body {
						padding: 20px;
						overflow-y: auto;
					}
					
					.answer-editor {
						flex: 1;
						overflow: auto;
					}
					
					.patient-info {
						display: flex;
						flex-wrap: wrap;
						gap: 16px;
						margin-top: 8px;
						font-size: 14px;
						color: #64748b;
						font-family: 'Pretendard', sans-serif;
					}
					
					.question-container, .review-container {
						display: flex;
						margin-bottom: 20px;
						background-color: #f8f9fa;
						border-radius: 8px;
						overflow: hidden;
						box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
						font-family: 'Pretendard', sans-serif;
					}
					
					.question-label, .review-label {
						min-width: 110px;
						padding: 15px;
						background-color: #eef2ff;
						color: #4f46e5;
						font-weight: 600;
						display: flex;
						flex-direction: column;
						justify-content: center;
						font-family: 'Pretendard', sans-serif;
					}
					
					.review-label {
						background-color: #ecfdf5;
						color: #059669;
					}
					
					.question-content, .review-content {
						flex: 1;
						padding: 15px;
						min-height: 80px;
						font-family: 'Pretendard', sans-serif;
					}
					
					.stars-container {
						margin-top: 8px;
						display: flex;
						align-items: center;
					}
					
					.satisfaction-score {
						margin-left: 8px;
						font-size: 14px;
						color: #059669;
						font-family: 'Pretendard', sans-serif;
					}
					
					.image-section {
						margin-top: 20px;
					}
					
					.image-title {
						font-size: 16px;
						margin-bottom: 10px;
						color: #334155;
						font-family: 'Pretendard', sans-serif;
						font-weight: 600;
					}
					
					.main-image-container {
						width: 100%;
						height: 350px;
						display: flex;
						justify-content: center;
						align-items: center;
						background-color: #f8f9fa;
						border-radius: 8px;
						margin-bottom: 15px;
						overflow: hidden;
					}
					
					.main-image {
						max-width: 100%;
						max-height: 100%;
						object-fit: contain;
					}
					
					.thumbnail-gallery {
						display: flex;
						gap: 10px;
						overflow-x: auto;
						padding: 5px 0;
						margin-bottom: 10px;
					}
					
					.thumbnail-item {
						width: 80px;
						height: 80px;
						border-radius: 6px;
						overflow: hidden;
						cursor: pointer;
						border: 2px solid transparent;
						transition: all 0.2s;
					}
					
					.thumbnail-item.active {
						border-color: #2c3e50;
					}
					
					.thumbnail-image {
						width: 100%;
						height: 100%;
						object-fit: cover;
					}
					
					.action-buttons {
						display: flex;
						justify-content: flex-end;
						gap: 10px;
						padding: 16px 20px;
						background-color: #f8f9fa;
						border-top: 1px solid #edf2f7;
					}
					
					@media (max-width: 576px) {
						.action-buttons {
							flex-direction: column;
						}
						
						.primary-button, .secondary-button {
							width: 100%;
						}
						
						.uploaded-images-container {
							justify-content: center;
						}
					}
					
					.primary-button, .secondary-button {
						border-radius: 6px;
						padding: 10px 20px;
						font-weight: 500;
						transition: all 0.2s;
						font-family: 'Pretendard', sans-serif;
					}
					
					.primary-button {
						background-color: #2c3e50;
						border-color: #2c3e50;
					}
					
					.primary-button:hover {
						background-color: #1e2a36;
						border-color: #1e2a36;
					}
					
					.secondary-button {
						background-color: #e2e8f0;
						border-color: #e2e8f0;
						color: #475569;
					}
					
					.secondary-button:hover {
						background-color: #cbd5e1;
						border-color: #cbd5e1;
					}
					
					/* 이미지 업로드 영역 스타일 */
					.image-upload-area {
						margin-bottom: 20px;
						background-color: #f8f9fa;
						border-radius: 8px;
						padding: 15px;
						border: 1px dashed #cbd5e1;
					}
					
					.image-upload-header {
						display: flex;
						justify-content: space-between;
						align-items: center;
						margin-bottom: 10px;
					}
					
					@media (max-width: 576px) {
						.image-upload-header {
							flex-direction: column;
							align-items: flex-start;
							gap: 10px;
						}
						
						.image-upload-button {
							width: 100%;
						}
					}
					
					.image-upload-title {
						margin: 0;
						font-size: 16px;
						color: #2c3e50;
						font-family: 'Pretendard', sans-serif;
						font-weight: 600;
					}
					
					.image-upload-button {
						font-size: 14px;
						font-family: 'Pretendard', sans-serif;
					}
					
					.uploaded-images-container {
						display: flex;
						flex-wrap: wrap;
						gap: 12px;
						margin-top: 10px;
					}
					
					.uploaded-image-item {
						width: 120px;
						background-color: white;
						border-radius: 6px;
						overflow: hidden;
						box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
						position: relative;
						transition: all 0.2s;
					}
					
					.uploaded-image-item:hover {
						box-shadow: 0 3px 6px rgba(0, 0, 0, 0.15);
						transform: translateY(-2px);
					}
					
					.uploaded-image-preview {
						width: 100%;
						height: 80px;
						overflow: hidden;
						background-color: #f1f5f9;
						display: flex;
						align-items: center;
						justify-content: center;
					}
					
					.uploaded-image-preview img {
						width: 100%;
						height: 100%;
						object-fit: cover;
					}
					
					.uploaded-image-info {
						padding: 6px 8px;
						font-size: 12px;
						display: flex;
						flex-direction: column;
						font-family: 'Pretendard', sans-serif;
					}
					
					.uploaded-image-name {
						font-weight: 500;
						color: #334155;
						white-space: nowrap;
						overflow: hidden;
						text-overflow: ellipsis;
					}
					
					.uploaded-image-size {
						color: #64748b;
						font-size: 11px;
					}
					
					.uploaded-image-delete {
						position: absolute;
						top: 4px;
						right: 4px;
						background-color: rgba(255, 255, 255, 0.7);
						border-radius: 50%;
						width: 24px;
						height: 24px;
						display: flex;
						align-items: center;
						justify-content: center;
						cursor: pointer;
						opacity: 0.7;
						transition: opacity 0.2s;
					}
					
					.uploaded-image-delete:hover {
						opacity: 1;
						background-color: rgba(255, 255, 255, 0.9);
					}
				`}
			</style>
		</>
	 )
  }