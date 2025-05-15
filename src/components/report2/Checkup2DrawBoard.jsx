/**
 * Checkup2DrawBoard
 *-------------------------------------------------------------------------------------------
 * 검진 보드 ( 이미지 | Draw 보드 | checkup )
 * 
 * orientation: "vertical","horizontal"
 * overflow: "unset","auto"
 * align:horizontal('start' | 'center' | 'end' | 'stretch')
 * align:vertical('top' | 'middle' | 'bottom' | 'stretch)
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { Splitter } from "@progress/kendo-react-layout";
import { CommonImageListPanel } from 'components/report3/CommonImageListPanel';
import { ImageBasicPanel } from 'components/report3/ImageBasicPanel';


export const Checkup2DrawBoard = React.memo((props) => {
	const { 
		panes, panelOrientation, boardWidth, boardHeight, 
		drawEditMode, imageListEditMode, showZoomEnable,imagePath, imageSizeHeightBase,
		drawDataMode,
		images
	} = props;

	const [splitterPanes, setSplitterPanes] = React.useState(panes);
	const [selectImage, setSelectImage] = React.useState(images[0]??null);
	const [imageList, setImageList] = React.useState(images);
	const [imageListHeight, setImageListHeight] = React.useState(0);
	const splitterRef = React.useRef(null);



	/* 이미지 리스트 높이 계산 */
	React.useEffect(() => {
    if (splitterRef.current) {

			//splitterRef.current?.props.panes 중에 size 존재 항목
			const size = splitterRef.current?.props.panes.filter((pane) => pane.size).map((pane) => parseInt(pane.size.replace(/[^0-9]/g, '')));

			if(panelOrientation === "vertical") {
				if(size.length > 0) {
					setImageListHeight(size[0]-15);
				}
			} else {
				setImageListHeight(size[0]-15);
			}
    }
	}, []);


	/* 이미지 리스트, 선택 이미지 변경 */
	React.useEffect(() => {
		if(images) {
			setImageList(images);
			setSelectImage(images[0]);
		}
	},[images]);




	//이미지 선택 변경
	const changeSelectImage = React.useCallback(
	(image) => {
		setSelectImage(image);
	},[setSelectImage,]);


	/* 이미지 리스트 변경 시 선택 이미지 변경 */
	React.useEffect(() => {
		if(selectImage?.filename){
			const image = imageList.find((image) => image?.filename === selectImage?.filename);
			setSelectImage(image);
		}
	},[imageList]);



	return (
		<>
			<Splitter
				ref={splitterRef}
				style={{ width: boardWidth? boardWidth: "100%", height: boardHeight ? boardHeight : "100%"}}
				panes={splitterPanes}
				orientation={panelOrientation}
			>

				{/* 이미지 리스트 */}
				<CommonImageListPanel 
					images={imageList} 
					orientation={panelOrientation === "horizontal" ? "vertical" : "horizontal"} 
					overflow={"auto"} hAlign={'start'} vAlign={"top"} 
					layoutWidth={panelOrientation === "horizontal" ? imageListHeight : "100%"} 
					layoutHeight={panelOrientation === "horizontal" ? "100%" : imageListHeight} 
					imageWidth={panelOrientation === "horizontal" ? `${imageListHeight}px`: "auto"} 
					imageHeight={panelOrientation === "horizontal" ? "auto" : `${imageListHeight}px`} //이미지 리스트의 높이 지정

					editMode={imageListEditMode}
					showZoom={showZoomEnable}
					onChangeSelectImage={changeSelectImage}
					imagePath={imagePath}
				/>				

				{/* 선택 이미지 */}
				<ImageBasicPanel 
					drawDataMode={drawDataMode}
					selectImage={selectImage} 
					editMode={drawEditMode} 
					imageSizeHeightBase={imageSizeHeightBase}
				/>




			</Splitter>
		
		</>
	)
});