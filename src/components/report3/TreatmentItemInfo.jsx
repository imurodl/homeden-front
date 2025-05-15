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
import { useTreatmentItemListStore } from './useCheckup3Stores';


export const TreatmentItemInfo = (props) => {
	const {data, setData} = props;
	const {treatmentItemList} = useTreatmentItemListStore();      //치료 항목 리스트
	const [treatmentItem, setTreatmentItem] = React.useState(null);
	const [windowSize, setWindowSize ] = React.useState({width:window.innerWidth*0.9, height:window.innerHeight*0.9});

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
					className='image-window'
					draggable={true}
					title={`치료 관련 자료`} 
					onClose={()=>setData({visible:false, data:null})} 
					width={windowSize?.width??350} height={windowSize?.height??800}
				>
					<div className='d-flex flex-row' style={{height: '100%', width: '100%'}}>
						<div className='d-flex flex-column' style={{width: '50%', height: '100%'}}>
							{/* 치료 관련 동영상 */}
							<Card className='mb-2' style={{width: '100%', flex: '0 0 auto', height: 'auto'}}>
									<CardHeader className="trans-card-header" style={{borderColor: `var(--kendo-color-border)`}}>
										<CardTitle>
											<h4>
												<span className="mr-3 span-label align-middle" style={{width:'auto', height:'40px', backgroundColor: 'var(--green)'}}>
													{treatmentItem?.name}
												</span>
												치료 관련 동영상
											</h4>
										</CardTitle>
									</CardHeader>
									<CardBody className='d-flex justify-content-center align-items-center'> 
									{treatmentItem?.video_info ? (
										<YoutubePlayer videoId={treatmentItem?.video_info} width={'600'} height={'300'} />
									) : (
										<div style={{height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0f0f0', width: '100%'}}>
											<p>동영상 정보가 없습니다</p>
										</div>
									)}							
									</CardBody>
							</Card>

							{/* 치료 사례 */}
							<Card className='mt-2' style={{width: '100%', flex: '1 1 auto', display: 'flex', flexDirection: 'column'}} >
								<CardHeader className="trans-card-header" style={{borderColor: `var(--kendo-color-border)`}}>
								<CardTitle>
										<h4>
											<span className="mr-3 span-label align-middle" style={{width:'auto', height:'40px', backgroundColor: 'var(--green)'}}>
												{treatmentItem?.name}
											</span>
											치료 사례
										</h4>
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
										<div style={{flex: '1 1 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0f0f0'}}>
											<p>치료 사례 이미지가 없습니다</p>
										</div>
									)}
								</CardBody>
							</Card>
						</div>
						

						<div className='d-flex flex-column' style={{width: '50%', height: '100%', paddingLeft: '8px'}}>
							{/* 치료 설명 */}
							<Card style={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column'}}>
								<CardHeader className="trans-card-header" style={{borderColor: `var(--kendo-color-border)`}}>
									<CardTitle>
										<h4>
											<span className="mr-3 span-label align-middle" style={{width:'auto', height:'40px', backgroundColor: 'var(--green)'}}>
												{treatmentItem?.name}
											</span>
											치료 설명
										</h4>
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
										<div style={{flex: '1 1 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0f0f0'}}>
											<p>치료 설명 정보가 없습니다</p>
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