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
					width={windowSize?.width??350} height={800}
				>
					
					<div className='d-flex flex-row'>
						{/* 치료 설명 */}
						<Card className='mx-2' style={{width: '100%'}}>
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
							<CardBody className='d-flex flex-wrap justify-content-start'> 
								{/* 답변 이미지 & 답변 내용 */}
								<EditorCustom2 
									data={treatmentItem?.info?.content}
									resizable={false}
									constraints={{width: "100%", height: "100%"}}
									editable={false}
									hideToolBar={true}
									showSaveButton={false}
								/> 

							</CardBody>
						</Card>
						
						
						{/* 치료 사례 */}
						<Card className='mx-2' style={{width: '100%'}} >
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
							<CardBody className=''> 
								<ScrollView className='scroll-view' style={{width: "100%", height: "500px"}} automaticViewChange={false}>
										{treatmentItem?.image_info.map((image, index) => {
											return (
												<div key={index} style={{ width: "100%", height: "500px", display: "flex", alignItems: "center", justifyContent: "center" }}>
													<img 
														src={image?.file_url} 
														alt={'KendoReact ScrollView Photo'} 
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
							</CardBody>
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