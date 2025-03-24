/**
 * ImageListPanel
 *-------------------------------------------------------------------------------------------
 * 이미지 리스트 판텔
 * orientation: "vertical","horizontal"
 * overflow: "unset","auto"
 * align:horizontal('start' | 'center' | 'end' | 'stretch')
 * align:vertical('top' | 'middle' | 'bottom' | 'stretch)
 *-------------------------------------------------------------------------------------------
 */
 import React from 'react';
 import { StackLayout, Card, CardTitle, CardImage, CardBody} from "@progress/kendo-react-layout";
 import { Badge, BadgeContainer } from '@progress/kendo-react-indicators';
 import { 
  ShowImageImg
  } from 'libs';

 const emptyIcon = "up.png";

//orientation 


 export const ImageListPanel = React.memo(
	(props) => {
	const {images, data, badgeTitle, orientation, layoutWidth, layoutHeight, imageWidth, imageHeight, overflow, hAlign, vAlign, onChangeSelectImage} = props;

	return (
		<div style={{overflow:`${overflow}`}}>
			<StackLayout
				className='p-1'
				orientation={orientation}
				align={{horizontal: hAlign, vertical: vAlign}}
				gap={4}
				style={{
					width: orientation === "horizontal" ? `max-content` : `${layoutWidth}`,
					height: orientation === "horizontal" ? `${layoutHeight}` : `100%`,
					backgroundColor: "var(--warning)"
				}}
      	>
				{	
					Object.entries(images).map(([key, value], index) => {	
						return (							
							<div className="image-with-text" key={index} style={{ alignSelf: "center" }} onClick={() => {onChangeSelectImage(key,value)}}>
								<BadgeContainer className='m-0'>
									{/*<ShowImageImg isPopup={false} value={value} defaultImage={`${process.env.PUBLIC_URL}/front_resource/static/left.png`} width={imageWidth} height={imageHeight}/>*/}
									<img
										height={imageHeight??'auto'}
										width={imageWidth??'auto'}
										className='img-selecor'
										src={value? value : `${process.env.PUBLIC_URL}/front_resource/static/left.png`}
										alt="image_file"
									/>
									<Badge align={{vertical: 'top',horizontal: 'start'}} position={'inside'}>{key}</Badge>
									{
										data[key] && (
											<Badge align={{vertical: 'top',horizontal: 'end'}} position={'inside'} themeColor='error'>{badgeTitle}</Badge>
										)
									}
									
								</BadgeContainer>
							</div>
						)	
					})
				}
			</StackLayout>
		</div>

	)
});