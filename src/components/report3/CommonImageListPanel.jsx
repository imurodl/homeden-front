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
 
 /* 빈 이미지(추가 버튼) 컨테이너 스타일 */
 const EMPTY_IMAGE_STYLE = {
	display: 'flex',
	justifyContent: 'center',
	alignItems: 'center',
	height: '100%',
	width: '100%',
	boxSizing: 'border-box'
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
	const [selectedImage, setSelectedImage] = React.useState(null);
	const scrollContainerRef = React.useRef(null);

	/* 썸네일 컨테이너 높이 설정 */
	React.useEffect(() => {
		if (scrollContainerRef.current) {
			// 수평 레이아웃인 경우 이미지 높이로 고정
			if (orientation === "horizontal") {
				const imageHeightNum = parseInt(imageHeight) || 0;
				// 이미지 높이 + 여유 공간 (선택 효과와 업로더 버튼이 잘리지 않도록 충분한 여유 확보)
				const containerHeight = imageHeightNum + (editMode ? 20 : 8);
				scrollContainerRef.current.style.height = `${containerHeight}px`;
			} else {
				scrollContainerRef.current.style.height = '100%';
			}
		}
	}, [orientation, imageHeight, layoutKey, editMode]);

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
		
		// 첫 번째 "notEmpty" 이미지를 선택된 상태로 설정
		if (newImageList.length > 0) {
			const firstNonEmptyImage = newImageList.find(img => img.image_type === "notEmpty");
			if (firstNonEmptyImage) {
				setSelectedImage(firstNonEmptyImage);
			}
		}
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
		if(image?.image_type !== "empty") {
			setSelectedImage(image);
			if(onChangeSelectImage) {
				onChangeSelectImage(image);
			}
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

	// 이미지가 현재 선택된 이미지인지 확인하는 함수
	const isSelected = (image) => {
		return selectedImage && 
			((image.file_id && selectedImage.file_id && image.file_id === selectedImage.file_id) || 
			 (image.filename && selectedImage.filename && image.filename === selectedImage.filename));
	}

	return (
		<div className='p-1' style={{backgroundColor: "white", position: 'relative', boxSizing: 'border-box', overflow: 'hidden'}} >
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
						gap={4}
						style={{
							width: orientation === "horizontal" ?  `max-content` : `${layoutWidth}`,
							height: orientation === "horizontal" ? `${layoutHeight}` : `100%`,
							boxSizing: 'border-box'
						}}
					>
						{	
							imageList.map((image, index) => {
								const isImageSelected = isSelected(image);
								return (							
									<div 
										className={`image-with-text ${isImageSelected ? 'selected-thumbnail' : ''}`} 
										key={index} 
										style={{ alignSelf: "center" }} 
										onClick={() => {changeSelectImage(image)}}
									>
										<BadgeContainer className={`m-0 ${isImageSelected ? 'selected-badge' : ''} ${image?.image_type === "empty" ? 'empty-badge' : ''}`} style={{
											width: isImageSelected ? `calc(${imageWidth} - 4px)` : imageWidth, 
											height: isImageSelected ? `calc(${imageHeight} - 4px)` : imageHeight, 
											borderRadius: "8px", 
											overflow: "hidden",
											border: isImageSelected ? '1px solid #0066cc' : (image?.image_type === "empty" ? 'none' : '1px solid transparent'),
											transition: 'all 0.2s ease'
										}}>
											{ /* 빈 이미지 데이터일 경우 이미지 업로더 표시 */
												(image?.image_type === "empty") ? (
													<div style={EMPTY_IMAGE_STYLE} className="empty-image-container">
														<ImageUploader data={image} width={imageWidth} height={imageHeight} prefix={imagePath} onChangeFileId={(fileId) => addImage(index,fileId)} 
															isResize={true} resizeWidth={1500} resizeHeight={1500} resizeImageType={'PNG'} resizeImageQuality={100} resizeRotation={0} resizeOutputType={'base64'}
															style={{border: 'none', background: 'transparent'}}
														/>
													</div>
												
												) : (
													<>
														<div className="image-container">
															<ShowImageImg isPopup={showZoom??true} value={image?.file_url} title={image?.filename} width={imageWidth} height={imageHeight} />
														</div>
														{isShowFileName && (
															<div className="modern-label">
																<span className="label-text">{image?.filename}</span>
															</div>
														)}
														{	/*삭제 버튼 */
															(editMode && image?.image_type !== "empty") && 
																<Button svgIcon={xCircleIcon} size={'small'} type="button" themeColor='error' rounded={'full'} 
																	onClick={(e) => {
																		e.stopPropagation();
																		deleteImage(index);
																	}}
																	style={{ 
																		width: `auto`, 
																		position:"absolute", 
																		zIndex: 8,
																		top: isImageSelected ? 24 : 5,
																		right: 10,
																		opacity: 1,
																		background: 'rgba(255, 235, 235, 0.9)',
																		boxShadow: '0 2px 5px rgba(255, 0, 0, 0.2)',
																		border: '1px solid rgba(255, 100, 100, 0.5)'
																	}}
																	className="delete-thumbnail-btn"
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
							overflow: hidden;
						}
						
						.thumbnails-scroll-container {
							flex: 1;
							overflow-x: hidden;
							overflow-y: hidden;
							scroll-behavior: smooth;
							-webkit-overflow-scrolling: touch;
							padding: 4px 16px; /* 좌우 패딩 추가하여 버튼과 겹치지 않도록 */
							width: 100%;
							position: relative;
						}
						
						.image-with-text {
							cursor: pointer;
							position: relative;
							transition: all 0.25s cubic-bezier(0.2, 0, 0.2, 1);
							margin: 0 2px;
							border-radius: 8px;
							box-sizing: border-box;
						}
						
						.image-with-text:hover {
							transform: translateY(-1px) scale(1.02);
							z-index: 5;
						}
						
						.image-with-text:not(.selected-thumbnail):hover BadgeContainer {
							box-shadow: 0 6px 12px rgba(0,0,0,0.12);
						}
						
						.selected-thumbnail {
							background: linear-gradient(135deg, rgba(0,102,204,0.08) 0%, rgba(0,102,204,0.01) 100%);
							transform: scale(0.98);
							padding: 0;
							margin: 0 3px;
						}
						
						.selected-thumbnail::before {
							content: '';
							position: absolute;
							top: 0;
							right: 0;
							width: 18px;
							height: 18px;
							background-color: #0066cc;
							border-radius: 0 8px 0 8px;
							z-index: 6;
						}
						
						.selected-thumbnail::after {
							content: '✓';
							position: absolute;
							top: 0;
							right: 5px;
							color: white;
							font-size: 12px;
							font-weight: bold;
							z-index: 7;
						}
						
						.selected-badge {
							box-shadow: 0 5px 15px rgba(0, 102, 204, 0.25) !important;
							transform: scale(1.02);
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
							
							.selected-thumbnail::before {
								width: 18px;
								height: 18px;
							}
							
							.selected-thumbnail::after {
								right: 5px;
								font-size: 12px;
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
							
							.selected-thumbnail::before {
								width: 16px;
								height: 16px;
							}
							
							.selected-thumbnail::after {
								right: 4px;
								top: 0;
								font-size: 11px;
							}
							
							.image-with-text {
								margin: 0 1px;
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
						
						.delete-thumbnail-btn {
							transition: all 0.2s ease;
							color: #ff3333 !important;
							min-width: 22px !important;
							min-height: 22px !important;
						}
						
						.delete-thumbnail-btn:hover {
							opacity: 1 !important;
							transform: scale(1.15);
							background: rgba(255, 220, 220, 1) !important;
							box-shadow: 0 3px 6px rgba(255, 0, 0, 0.25) !important;
							border: 1px solid rgba(255, 80, 80, 0.8) !important;
						}
						
						.delete-thumbnail-btn:active {
							transform: scale(0.95);
							background: rgba(255, 200, 200, 1) !important;
						}
						
						.selected-thumbnail .delete-thumbnail-btn {
							background: rgba(255, 235, 235, 0.95) !important;
						}
						
						.delete-thumbnail-btn .k-svg-icon svg {
							fill: #e53e3e !important;
							width: 16px !important;
							height: 16px !important;
						}
						
						.delete-thumbnail-btn:hover .k-svg-icon svg {
							fill: #cc0000 !important;
						}
						
						/* 이미지 업로더(추가 버튼) 스타일 */
						.empty-image-container {
							border-radius: 8px;
							background-color: transparent;
							border: none;
							display: flex;
							justify-content: center;
							align-items: center;
							transition: all 0.2s ease;
						}
						
						.empty-image-container:hover {
							background-color: rgba(240, 245, 250, 0.5);
							box-shadow: none;
						}
						
						/* 일반 이미지 컨테이너 스타일 */
						.image-container {
							width: 100%;
							height: 100%;
							display: flex;
							justify-content: center;
							align-items: center;
							border-radius: 6px;
							overflow: hidden;
							box-sizing: border-box;
						}
						
						.selected-badge .image-container {
							transform: scale(0.98);
						}
						
						/* 빈 이미지 배지 스타일 */
						.empty-badge {
							background-color: transparent !important;
							box-shadow: none !important;
						}
						
						/* 모던한 이미지 라벨 스타일 */
						.modern-label {
							position: absolute;
							top: 8px;
							left: 8px;
							background: rgba(0, 0, 0, 0.65);
							color: white;
							padding: 3px 8px;
							border-radius: 4px;
							font-size: 12px;
							font-weight: 500;
							max-width: 80%;
							backdrop-filter: blur(3px);
							box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
							opacity: 0.9;
							transition: all 0.2s ease;
							z-index: 5;
							border-left: 2px solid #0066cc;
							letter-spacing: 0.3px;
						}
						
						.modern-label:hover {
							opacity: 1;
							transform: translateY(-1px);
							box-shadow: 0 3px 6px rgba(0, 0, 0, 0.3);
						}
						
						.label-text {
							display: block;
							white-space: nowrap;
							overflow: hidden;
							text-overflow: ellipsis;
							max-width: 100%;
						}
						
						.selected-thumbnail .modern-label {
							background: rgba(0, 102, 204, 0.75);
							border-left: 2px solid white;
						}
			`}
			</style>
		</div>
	)
});