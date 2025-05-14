/**
 * CommonImageListPanel
 *-------------------------------------------------------------------------------------------
 * 이미지 리스트 판텔
 * orientation: "vertical","horizontal"
 * overflow: "unset","auto"
 * align:horizontal('start' | 'center' | 'end' | 'stretch')
 * align:vertical('top' | 'middle' | 'bottom' | 'stretch)
 * image Data의 2가지 형태 존재
 * 배열 형태: [{file_id:0, filename:"", size:"", file_url:""}]
 * 객체 형태: {상악: url, 하악: url, ...}
 *  *-------------------------------------------------------------------------------------------
 */
 import React from 'react';
 import Enumerable from "linq";
 import { StackLayout, Card, CardTitle, CardImage, CardBody} from "@progress/kendo-react-layout";
 import { Badge, BadgeContainer } from '@progress/kendo-react-indicators';
 import { FloatingActionButton } from '@progress/kendo-react-buttons';
 import { SvgIcon } from '@progress/kendo-react-common';
 import { xCircleIcon } from '@progress/kendo-svg-icons';
 import { Button } from '@progress/kendo-react-buttons';
 import { ShowImageImg} from 'libs';
 import { ImageUploader } from 'components/common/ImageUploader';
 
 /* 이미지 데이터가 없을 경우 표시할 이미지 데이터 */
 const EMPTY_IMAGE_DATA = {
	file_id: 0,
	filename: "",
	size: "",
	file_url: `${process.env.PUBLIC_URL}/front_resource/static/emptyImage2.png`,
	image_type: "empty"
 };
 



 export const CommonImageListPanel = React.memo(
	(props) => {
	const {
		images, imagePath, editMode, isShowFileName,
		orientation, layoutWidth, layoutHeight, imageWidth, imageHeight, overflow, hAlign, vAlign, 
		onChangeImages, onChangeSelectImage,
		showZoom
	} = props;
	const [imageList, setImageList] = React.useState([]);
	const [layoutKey, setLayoutKey] = React.useState(1);



	/* 초기 이미지 리스트 가공 */
	React.useEffect(() => {
	
		let newImageList = [];
    if(typeof images === "object" && Array.isArray(images)) {
				/* 이미지 배열인 경우 */
			newImageList = images??[];
		} else {
			/* 이미지 데이터가 객체일 경우 배열로 변환 */
			newImageList = Object.entries(images).map(([key, value]) => ({
				file_id: value?.file_id ?? 0,
				filename: key,
				size: value?.size ?? "",
				file_url: value?.file_url ?? "",
				image_type: "notEmpty"
			}));
		}

		/* 수정 모드일 경우 빈 이미지 데이터 추가 */
		if(editMode){
			newImageList = newImageList.filter((item) => (item?.image_type !== "empty"));
			newImageList.unshift(EMPTY_IMAGE_DATA);
		}
		setImageList(newImageList);
		setLayoutKey(layoutKey + 1);
	},[images]);


	/* 이미지 추가 (DB에 바로 반영됨) */
	const addImage = (index,fileId) => {
		//변경된 파일의 파일아이디를 저장
		if(editMode){
			let newImageList = [...imageList, {file_id: fileId, image_type: "notEmpty"}];
			newImageList = Enumerable.from(newImageList).where((item) => item?.image_type !== "empty").toArray();
			onChangeImages(newImageList);
		}
	}
	/* 이미지 삭제 (DB에 바로 반영됨) */
	const deleteImage = (index) => {
		//선택 파일을 제외한 리스트 전달
		if(editMode){
			const newImageList = Enumerable.from(imageList).where((item,i) => (i !== index && item?.image_type !== "empty")).toArray();
			onChangeImages(newImageList);
		}
	}

	/* 이미지 선택 변경	*/
	const changeSelectImage = (image) => {
		if(onChangeSelectImage && image?.image_type !== "empty") {
			onChangeSelectImage(image);
		}
	}

	return (
		<div className='px-2' style={{overflow:`${overflow}`, backgroundColor: "white"}} >
			<StackLayout
				key={layoutKey}
				className='p-0'
				orientation={orientation}
				align={{horizontal: hAlign, vertical: vAlign}}
				gap={1}
				style={{
					width: orientation === "horizontal" ?  `max-content` : `${layoutWidth}`,
					height: orientation === "horizontal" ? `${layoutHeight}` : `100%`,
					//backgroundColor: "var(--warning)"
				}}
      >
				{	
					imageList.map((image, index) => {
						return (							
							<div className="image-with-text" key={index} style={{ alignSelf: "center" }} onClick={() => {changeSelectImage(image)}}>
								<BadgeContainer className='m-0' style={{width: imageWidth, height: imageHeight}}>
									{ /* 빈 이미지 데이터일 경우 이미지 업로더 표시 */
										(image?.image_type === "empty") ? (
											<ImageUploader data={image} width={imageWidth} height={imageHeight} prefix={imagePath} onChangeFileId={(fileId) => addImage(index,fileId)} 
												isResize={true} resizeWidth={1500} resizeHeight={1500} resizeImageType={'PNG'} resizeImageQuality={100} resizeRotation={0} resizeOutputType={'base64'}
											/>
										
										) : (
											<>
												<ShowImageImg isPopup={showZoom??true} value={image?.file_url} title={image?.filename} width={imageWidth} height={imageHeight} />
												{isShowFileName && (
													<Badge 
														align={{vertical: 'top',horizontal: 'start'}} position={'inside'} 
														style={{ top: 5, left: 10, maxWidth: `150px`, textOverflow: `ellipsis`, overflow: `hidden`, whiteSpace: `nowrap`,display: `block`}} 
													>
													{image?.filename}
												</Badge>
												)}
												{	/*삭제 버튼 */
													(editMode && image?.image_type !== "empty") && 
														<Button svgIcon={xCircleIcon} size={'small'} type="button" themeColor='error' rounded={'full'} 
															onClick={(e) => {
																e.stopPropagation();
																deleteImage(index);
															}}
															style={{ width: `auto`, position:"absolute", zIndex: 1,top: 5,right: 10,}}
														/>
												}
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