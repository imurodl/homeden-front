/**
 * DtImageListPanel
 *-------------------------------------------------------------------------------------------
 * 이미지 리스트 판텔
 * orientation: "vertical","horizontal"
 * overflow: "unset","auto"
 * align:horizontal('start' | 'center' | 'end' | 'stretch')
 * align:vertical('top' | 'middle' | 'bottom' | 'stretch)
 *-------------------------------------------------------------------------------------------
 */
 import React from 'react';
 import { useLoginInfoStore,checkupStepMachine,isExistItemArray } from 'libs';
 import { StackLayout, Card, CardTitle, CardImage, CardBody} from "@progress/kendo-react-layout";
 import { Badge, BadgeContainer } from '@progress/kendo-react-indicators';


 const emptyIcon = "up.png";

//orientation 

//문진표 뷰어
 export const DtImageListPanel = React.memo(
	(props) => {
	const {images, data, badgeTitle, orientation, overflow, hAlign, vAlign, onChangeSelectImage} = props;
	console.log("DtImageListPanel", images);
	
	return (
		<div className='DtImageListPanel'
			style={{
				overflow:`${overflow}`, 
				width: (orientation === "vertical")? "100%": "unset",
				height: (orientation === "horizontal")? "100%": "100%"
			}}
		>
			<StackLayout
				orientation={orientation}
				align={{horizontal: hAlign, vertical: vAlign}}
				gap={1}
      		>
				{	
					Object.entries(images).map(([key, value], index) => {	
						return (
							<Card className="k-flex-30" key={index}
								style={{
									width:(orientation === "vertical")? "unset":`300px`,
								}}
							>
							<CardBody style={{paddingBlock: 0, paddingInline: 0}}>
									<div className="image-with-text" key={index} onClick={() => {onChangeSelectImage(key,value)}}>
										<BadgeContainer className='m-0'>
											{/*<img src={`${process.env.PUBLIC_URL}/front_resource/${value??emptyIcon}`} style={{width: '100%', objectFit: 'scale-down'}} />*/}
											<CardImage className="k-card-cover" src={`${process.env.PUBLIC_URL}/front_resource/${value??emptyIcon}`} />
											{
												data[key] && (
													<Badge align={{vertical: 'top',horizontal: 'start'}} position={'inside'}>{badgeTitle}</Badge>
												)
											}
											
										</BadgeContainer>
									</div>
							</CardBody>
						</Card>			
						)	
					})
				}
			</StackLayout>
		</div>

	)
});