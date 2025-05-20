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
 import { xCircleIcon, chevronLeftIcon, chevronRightIcon } from '@progress/kendo-svg-icons';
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
	const [scrollPosition, setScrollPosition] = React.useState(0);
	const scrollContainerRef = React.useRef(null);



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

	// 스크롤 위치에 따른 버튼 상태 업데이트
	React.useEffect(() => {
		const checkScrollable = () => {
			if (scrollContainerRef.current) {
				const container = scrollContainerRef.current;
				const currentScrollPos = container.scrollLeft;
				const maxScrollLeft = container.scrollWidth - container.clientWidth;
				
				// 스크롤 위치 상태 업데이트
				setScrollPosition(currentScrollPos);
				
				// 로그인 경우 문제 해결에 도움이 됨
				// console.log(`현재 스크롤: ${currentScrollPos}, 최대 스크롤: ${maxScrollLeft}, 스크롤 가능 여부: ${maxScrollLeft > 0}`);
			}
		};

		// 초기 로딩 시 및 이미지 리스트 변경 시 스크롤 상태 확인
		setTimeout(checkScrollable, 300); // 이미지가 로딩된 후 확인하기 위한 지연

		// 스크롤 이벤트 리스너 등록
		const scrollContainer = scrollContainerRef.current;
		if (scrollContainer) {
			scrollContainer.addEventListener('scroll', checkScrollable);
			
			// 창 크기 변경 시에도 스크롤 상태 확인
			window.addEventListener('resize', checkScrollable);
		}

		// 클린업 함수
		return () => {
			if (scrollContainer) {
				scrollContainer.removeEventListener('scroll', checkScrollable);
			}
			window.removeEventListener('resize', checkScrollable);
		};
	}, [imageList, layoutKey]);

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

	// 좌우 스크롤 컨트롤 함수
	const handleScroll = (direction) => {
		if (scrollContainerRef.current) {
			const container = scrollContainerRef.current;
			const currentScrollPos = container.scrollLeft;
			const containerWidth = container.clientWidth;
			
			// 스크롤 이동량을 컨테이너 너비의 80%로 설정
			const scrollAmount = Math.max(160, containerWidth * 0.8);
			
			if (direction === 'left') {
				// 왼쪽으로 스크롤. 이미지 단위로 스크롤하기 위해 조정
				container.scrollLeft = Math.max(0, currentScrollPos - scrollAmount);
			} else {
				// 오른쪽으로 스크롤
				container.scrollLeft = Math.min(
					container.scrollWidth - containerWidth, 
					currentScrollPos + scrollAmount
				);
			}
		}
	};

	// 스크롤 가능 여부 확인
	const canScrollLeft = scrollPosition > 5; // 약간의 여유를 두어 경계 조건 처리
	const canScrollRight = scrollContainerRef.current ? 
		scrollContainerRef.current.scrollWidth > scrollContainerRef.current.clientWidth + scrollPosition + 5 : 
		false;

	return (
		<div className='p-2' style={{backgroundColor: "white", position: 'relative'}} >
			<div className="thumbnails-container">
				{/* 이미지 목록 */}
				<div 
					ref={scrollContainerRef} 
					className="thumbnails-scroll-container"
				>
					<StackLayout
						key={layoutKey}
						className='p-0'
						orientation={orientation}
						align={{horizontal: hAlign, vertical: vAlign}}
						gap={8}
						style={{
							width: orientation === "horizontal" ?  `max-content` : `${layoutWidth}`,
							height: orientation === "horizontal" ? `${layoutHeight}` : `100%`,
						}}
					>
						{	
							imageList.map((image, index) => {
								return (							
									<div className="image-with-text" key={index} style={{ alignSelf: "center" }} onClick={() => {changeSelectImage(image)}}>
										<BadgeContainer className='m-0' style={{
											width: imageWidth, 
											height: imageHeight, 
											borderRadius: "8px", 
											overflow: "hidden"
										}}>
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
				</div>
				
				{/* 좌우 스크롤 버튼 - 오버레이 형태로 */}
				<Button 
					className={`scroll-button scroll-button-overlay left-button ${editMode ? 'editmode-left-button' : ''}`}
					onClick={() => handleScroll('left')}
					disabled={!canScrollLeft}
					rounded="full"
					fillMode="solid"
					size="small"
					title="이전 이미지"
				>
					<SvgIcon icon={chevronLeftIcon} className="scroll-button-icon" />
				</Button>
				
				<Button 
					className="scroll-button scroll-button-overlay right-button"
					onClick={() => handleScroll('right')}
					disabled={!canScrollRight}
					rounded="full"
					fillMode="solid"
					size="small"
					title="다음 이미지"
				>
					<SvgIcon icon={chevronRightIcon} className="scroll-button-icon" />
				</Button>
			</div>
			<style>
			{`
				.thumbnails-container {
					display: flex;
					align-items: center;
					position: relative;
					width: 100%;
					height: 100%;
					padding: 0;
				}
				
				.thumbnails-scroll-container {
					flex: 1;
					overflow-x: hidden;
					scroll-behavior: smooth;
					-webkit-overflow-scrolling: touch;
					padding: 4px 16px; /* 좌우 패딩 추가하여 버튼과 겹치지 않도록 */
					width: 100%;
					position: relative;
				}
				
				.scroll-button {
					background-color: rgba(245, 245, 245, 0.92) !important; /* 배경색을 약간 더 밝게 */
					border: 1px solid rgba(200, 200, 200, 0.8) !important; /* 테두리 색상도 조정 */
					width: 40px !important; /* 버튼 크기 살짝 키움 */
					height: 40px !important; /* 버튼 크기 살짝 키움 */
					min-width: 40px !important;
					display: flex;
					align-items: center;
					justify-content: center;
					z-index: 10;
					box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
					transition: all 0.25s ease;
					flex-shrink: 0;
					backdrop-filter: blur(2px);
					-webkit-backdrop-filter: blur(2px);
					padding: 0 !important; 
					display: flex !important; /* Kendo Button 내부 아이콘 정렬을 위해 */
					align-items: center !important;
					justify-content: center !important;
				}
				
				.scroll-button-overlay {
					position: absolute;
					top: 50%;
					transform: translateY(-50%);
					opacity: 1; /* 항상 완전히 보이도록 설정 */
					transition: transform 0.3s ease, background-color 0.3s ease, box-shadow 0.3s ease;
				}
				
				.scroll-button-overlay:hover:not(:disabled) {
					transform: translateY(-50%) scale(1.08);
					background-color: rgba(230, 230, 230, 0.98) !important; 
					box-shadow: 0 3px 8px rgba(0, 0, 0, 0.2);
				}
				
				.left-button {
					left: 4px;
					border-radius: 50%;
				}
				
				.right-button {
					right: 4px;
					border-radius: 50%;
				}
				
				.editmode-left-button {
					left: 150px !important; /* editMode일 때 이미지 추가 버튼 공간 확보 (imageHeight + gap + 여유) */
				}
				
				.scroll-button-icon.k-svg-icon svg {
					width: 22px !important; /* 아이콘 크기 키움 */
					height: 22px !important; /* 아이콘 크기 키움 */
					fill: #333 !important; /* 아이콘 색상을 진한 회색으로 */
				}
				
				.scroll-button:hover:not(:disabled) .scroll-button-icon.k-svg-icon svg {
					fill: #000 !important; /* 호버 시 아이콘 색상을 더 진하게 */
				}
				
				.scroll-button:active:not(:disabled) {
					transform: translateY(-50%) scale(0.96);
					box-shadow: 0 2px 5px rgba(0, 0, 0, 0.15);
					background-color: rgba(220, 220, 220, 0.98) !important;
				}
				
				.scroll-button:disabled {
					opacity: 0.5 !important; 
					cursor: not-allowed;
					pointer-events: none;
					background-color: rgba(200, 200, 200, 0.6) !important; 
					border-color: rgba(180, 180, 180, 0.5) !important; 
					box-shadow: none !important;
				}
				
				.scroll-button:disabled .scroll-button-icon.k-svg-icon svg {
					fill: rgba(0, 0, 0, 0.3) !important; /* 비활성화 시 아이콘 색상 (더 연한 검은색) */
				}
				
				/* 반응형 디자인 */
				@media (max-width: 768px) {
					.scroll-button {
						width: 38px !important;
						height: 38px !important;
					}
					
					.scroll-button-icon.k-svg-icon svg {
						width: 20px !important;
						height: 20px !important;
					}
					
					.left-button {
						left: 6px;
					}
					
					.right-button {
						right: 6px;
					}
				}
				
				@media (max-width: 480px) {
					.scroll-button {
						width: 36px !important;
						height: 36px !important;
					}
					
					.scroll-button-icon.k-svg-icon svg {
						width: 18px !important;
						height: 18px !important;
					}
					
					.left-button {
						left: 4px;
					}
					
					.right-button {
						right: 4px;
					}
				}
				
				.static-fab2 {
					position: absolute !important;
					z-index: 2;
					top: 0px !important;
					right: 0px !important;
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