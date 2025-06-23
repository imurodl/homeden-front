import * as React from 'react';
import { Window } from '@progress/kendo-react-dialogs';
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  CardSubtitle,
} from "@progress/kendo-react-layout";
import { ScrollView } from '@progress/kendo-react-scrollview';
import { YoutubePlayer } from 'components/common/YoutubePlayer';
import { EditorCustom2 } from 'components/common/EditorCustom2';
import { useTreatmentItemListStore } from '../useCheckup3Stores';
import { PageHeader } from 'components/common/PageHeader';


export const TreatmentItemInfo = (props) => {
	const {data, setData} = props;
	const {treatmentItemList} = useTreatmentItemListStore();      //치료 항목 리스트
	const [treatmentItem, setTreatmentItem] = React.useState(null);
	const [windowSize, setWindowSize ] = React.useState({width:window.innerWidth*0.85, height:window.innerHeight*0.95});

	// 화면 크기에 따라 레이아웃 방향 결정
	const [isSmallScreen, setIsSmallScreen] = React.useState(window.innerWidth < 992);

	React.useEffect(() => {
		const handleResize = () => {
			setIsSmallScreen(window.innerWidth < 992);
			setWindowSize({
				width: window.innerWidth * 0.85,
				height: window.innerHeight * 0.95
			});
		};

		window.addEventListener('resize', handleResize);
		return () => window.removeEventListener('resize', handleResize);
	}, []);

  React.useEffect(() => {
    if(data?.data) {
			const item = treatmentItemList.find(item => item.code === data?.data?.code);
			if(item) {
				setTreatmentItem(item);
			}
    }
  }, [data]);


	 return (
		<>
			{data?.visible && (
				<Window 
					className='modern-window'
					draggable={true}
					title={`${treatmentItem?.name || ''} - 치료 관련 자료`} 
					onClose={()=>setData({visible:false, data:null})} 
					width={windowSize?.width??350} height={windowSize?.height??800}
				>
					<div className={`d-flex ${isSmallScreen ? 'flex-column' : 'flex-row'}`} style={{height: '100%', width: '100%'}}>
						<div className='d-flex flex-column' style={{
							width: isSmallScreen ? '100%' : '55%', 
							height: isSmallScreen ? 'auto' : '100%'
						}}>
							{/* 치료 관련 동영상 */}
							<Card className='modern-card mb-2' style={{width: '100%', flex: '0 0 auto', height: 'auto'}}>
									<CardHeader className="modern-card-header" style={{borderColor: `var(--kendo-color-border)`, padding: '12px 16px'}}>
										<CardTitle>
											<h4 className="section-title">치료 관련 동영상</h4>
										</CardTitle>
									</CardHeader>
									<CardBody className='d-flex justify-content-center align-items-center' style={{padding: '16px'}}> 
									{treatmentItem?.video_info ? (
										<div className="video-container">
											<div className="video-aspect-ratio">
												<YoutubePlayer videoId={treatmentItem?.video_info} width={'100%'} height={'100%'} />
											</div>
										</div>
									) : (
										<div style={{height: 350, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8f9fa', width: '100%', borderRadius: '8px'}}>
											<p className="empty-message">동영상 정보가 없습니다</p>
										</div>
									)}							
									</CardBody>
							</Card>

							{/* 치료 설명 */}
							<Card className='modern-card mt-2' style={{width: '100%', flex: '1 1 auto', display: 'flex', flexDirection: 'column'}} >
								<CardHeader className="modern-card-header" style={{borderColor: `var(--kendo-color-border)`, padding: '12px 16px'}}>
									<CardTitle>
										<h4 className="section-title">치료 설명</h4>
									</CardTitle>
								</CardHeader>
								<CardBody style={{flex: '1 1 auto', display: 'flex', flexDirection: 'column', overflow: 'auto'}}> 
									{treatmentItem?.info?.content ? (
										<EditorCustom2 
											data={treatmentItem?.info?.content}
											resizable={false}
											height={'100%'}
											constraints={{width: "100%", height: "100%"}}
											editable={false}
											hideToolBar={true}
											showSaveButton={false}
										/>
									) : (
										<div style={{flex: '1 1 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8f9fa', borderRadius: '8px'}}>
											<p className="empty-message">치료 설명 정보가 없습니다</p>
										</div>
									)}
								</CardBody>
							</Card>
						</div>
						

						<div className='d-flex flex-column' style={{
							width: isSmallScreen ? '100%' : '45%', 
							height: isSmallScreen ? '400px' : '100%', 
							paddingLeft: isSmallScreen ? '0' : '12px',
							paddingTop: isSmallScreen ? '12px' : '0'
						}}>
							{/* 치료 사례 */}
							<Card className='modern-card' style={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column'}}>
								<CardHeader className="modern-card-header" style={{borderColor: `var(--kendo-color-border)`, padding: '12px 16px'}}>
									<CardTitle>
										<h4 className="section-title">치료 사례</h4>
									</CardTitle>
								</CardHeader>
								<CardBody style={{flex: '1 1 auto', padding: 0, display: 'flex', flexDirection: 'column'}}> 
									{treatmentItem?.image_info && treatmentItem.image_info.length > 0 ? (
										<ScrollView className='scroll-view' style={{width: "100%", height: "100%", flex: '1 1 auto'}} automaticViewChange={false}>
											{treatmentItem?.image_info.map((image, index) => {
												return (
													<div key={index} style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
														<img 
															src={image?.file_url} 
															alt={'치료 사례 이미지'} 
															style={{ 
																maxWidth: "100%", 
																maxHeight: "100%", 
																objectFit: "contain"
															}} 
															draggable={false} 
														/>
													</div>
												);
											})}
										</ScrollView>
									) : (
										<div style={{flex: '1 1 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8f9fa', borderRadius: '8px'}}>
											<p className="empty-message">치료 사례 이미지가 없습니다</p>
										</div>
									)}
								</CardBody>
							</Card>						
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

					> .k-window-titlebar {
						background-color: #2c3e50;
						color: white;
						font-weight: 500;
						font-family: 'Pretendard', sans-serif;
						padding: 12px 20px;
						letter-spacing: 0.5px;
					}
					
					> .k-window-content {
						padding: 16px;
						background-color: #f8f9fa;
					}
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
				
				.section-title {
					margin: 0;
					font-size: 18px;
					font-weight: 600;
					color: #2c3e50;
					letter-spacing: 0.5px;
					font-family: 'Pretendard', sans-serif;
				}
				
				.empty-message {
					font-size: 14px;
					color: #6c757d;
					font-weight: 500;
				}
				
				.scroll-view {
					.k-svg-icon > svg {
						color: #2c3e50;
					}
				}
				
				.video-container {
					width: 100%;
					border-radius: 8px;
					overflow: hidden;
					box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
					background-color: #000;
				}
				
				.video-aspect-ratio {
					position: relative;
					padding-bottom: 56.25%; /* 16:9 비율 */
					height: 0;
					overflow: hidden;
				}
				
				.video-aspect-ratio iframe {
					position: absolute;
					top: 0;
					left: 0;
					width: 100%;
					height: 100%;
					border: none;
				}

				@media (max-width: 992px) {
					.modern-window {
						width: 95vw !important;
						height: 90vh !important;
					}
				}
			`}
		</style>
		</>
	 )
  }