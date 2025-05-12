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
 import Enumerable from "linq";
 import { StackLayout, Card, CardTitle, CardImage, CardBody} from "@progress/kendo-react-layout";
 import { Badge, BadgeContainer } from '@progress/kendo-react-indicators';
 import { FloatingActionButton } from '@progress/kendo-react-buttons';
 import { SvgIcon } from '@progress/kendo-react-common';
 import { xCircleIcon } from '@progress/kendo-svg-icons';
 import { Button } from '@progress/kendo-react-buttons';
 import { 
  ShowImageImg
  } from 'libs';
	
	import { ImageUploader } from 'components/common/ImageUploader';
 
 const emptyImageData = {
	file_id: 0,
	filename: "",
	size: "",
	file_url: `${process.env.PUBLIC_URL}/front_resource/static/emptyImage.png`
 };
 



 export const ImageListPanel = React.memo(
	(props) => {
	const {
		images, data, 
		imagePath, editMode,orientation, layoutWidth, layoutHeight, imageWidth, imageHeight, overflow, hAlign, vAlign, 
		onChangeImages, onChangeSelectImage,
		showZoom
	} = props;
	const [imageList, setImageList] = React.useState([]);
	const [formKey, setFormKey] = React.useState(1);



	React.useEffect(() => {

		let newImageList = images;
		if(editMode){
			newImageList = newImageList.concat(emptyImageData);
		}
		console.log("newImageList",newImageList);

		setImageList(newImageList);
		setFormKey(formKey + 1);
	},[images,data]);


	/* 이미지 추가 */
	const addImage = (index,fileid) => {
		console.log("changeImages",index, fileid);
		const newImageList = imageList.map((data, i) => {
			return (index === i) ? {file_id: fileid} : {file_id: data?.file_id}
		});
		onChangeImages(newImageList);
	}
	/* 이미지 삭제 */
	const deleteImage = (index) => {
		console.log("deleteImage",index,images);
		const newImageList = Enumerable.from(images).where((item,i) => i !== index).select((item) => ({file_id: item.file_id})).toArray();
		onChangeImages(newImageList);
	}



	return (
		<div className='px-2' style={{overflow:`${overflow}`, backgroundColor: "black"}} >
			<StackLayout
				key={formKey}
				className='p-0'
				orientation={orientation}
				align={{horizontal: hAlign, vertical: vAlign}}
				gap={2}
				style={{
					width: orientation === "horizontal" ?  `max-content` : `${layoutWidth}`,
					height: orientation === "horizontal" ? `${layoutHeight}` : `100%`,
					//backgroundColor: "var(--warning)"
				}}
      	>
				{	
					imageList.map((image, index) => {
						return (							
							<div className="image-with-text" key={index} style={{ alignSelf: "center" }} 
							onClick={() => {
								if(onChangeSelectImage) {
									onChangeSelectImage(image);
								}
							}}>
								<BadgeContainer className='m-0'>
									{
										(image?.file_id) > 0 ? (
											<>
												<ShowImageImg isPopup={showZoom??true} value={image?.file_url} title={image?.filename} width={imageWidth} height={imageHeight} />
												<Badge 
													align={{vertical: 'top',horizontal: 'start'}} position={'inside'} 
													style={{ top: 1, left: 10, maxWidth: `150px`, textOverflow: `ellipsis`, overflow: `hidden`, whiteSpace: `nowrap`,display: `block`}} 
													>
													{image?.filename}
												</Badge>
												{	/*삭제 버튼 */
														editMode && 
														<Button svgIcon={xCircleIcon} size={'small'} type="button" themeColor='error' rounded={'full'}
															onClick={() => deleteImage(index)}
															style={{ width: `auto`, position:"absolute", zIndex: 1,top: 1,right: 10,}}
														/>
												}
											</>
										) : (
											<>
											<ImageUploader data={image} width={imageWidth} height={imageHeight} prefix={imagePath} onChangeFileId={(fileid) => addImage(index,fileid)} 
												isResize={true} resizeWidth={1500} resizeHeight={1500} resizeImageType={'PNG'} resizeImageQuality={100} resizeRotation={0} resizeOutputType={'base64'}
											/>
											</>
										)
									}
									

								</BadgeContainer>
							</div>
						)	
					
					})
				}
			</StackLayout>
			<style>
			{`
				.static-fab2 {
						//width: auto, 
						position: absolute !important, 
						z-index: 2,
						top: 0px !important,
						right: 0px !important,

					}
					.static-fab2 .k-svg-icon {
						width: 20px !important;
						height: 20px !important;
					}
					.static-fab2 .k-fab-icon {
							padding-inline: 0;
							padding-block: 0;
					}
			`}
			</style>
		
		</div>

	)
});