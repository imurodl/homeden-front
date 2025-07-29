/**
 * Checkup3DrawBoard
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
import { CommonImageListPanel } from './CommonImageListPanel';
import { ImageBasicPanel } from './ImageBasicPanel';
import { 
	useCheckup3DataStore,
	usePanelSizeChageStore, 
	useCheckup3SelectDataStore,
	useCheckup3CurrentSelectReportTypeStore
 } from 'components/report3/useCheckup3Stores'
 import { isEmptyObject } from 'libs';

export const Checkup3DrawBoard = React.memo((props) => {
	const { 
		panes, panelOrientation, boardWidth, boardHeight, 
		drawEditMode, imageListEditMode, showZoomEnable, imagePath, imageSizeHeightBase,
		drawDataMode,
		images, 
		updateData,
		data,
		pageType,
		imageWarnings,
		isShowFileName,
		placeholderImage,
		boardId,
		onDataChange,
		hideDrawingTools
	} = props;


	const {bChangeSizeToggle, setChangeSizeToggle} = usePanelSizeChageStore();  	//이미지에 사이즈에 영향을 주는 모든 크기 변경 토글
	const {checkup3Data} = useCheckup3DataStore();                     						//작업 원내검진 데이터
	const {selectData, setSelectData} = useCheckup3SelectDataStore();            							//선택된 리포트 데이터
	const {currentSelectReportType, setCurrentSelectReportType} = useCheckup3CurrentSelectReportTypeStore(); 	//선택된 리포트 타입

	const [splitterPanes, setSplitterPanes] = React.useState(panes);
	const [selectImage, setSelectImage] = React.useState(images[0]??null);
	const [imageList, setImageList] = React.useState(images);
	const [imageListHeight, setImageListHeight] = React.useState(0);
	const splitterRef = React.useRef(null);
	
	// boardId가 있을 때만 사용하는 로컬 상태
	const [localSelectData, setLocalSelectData] = React.useState(null);

	// Checkup3TreatmentPlan.jsx에서 전달받은 data가 있는 경우 (checkup_result), 
	// currentSelectReportType을 'checkup_result'로 설정하여 의사가 수정한 데이터가 보이도록 함
	React.useEffect(() => {
		if (data && !isEmptyObject(data)) {
			setCurrentSelectReportType('checkup_result');
		}
	}, [data, setCurrentSelectReportType]);

	/* 이미지 리스트 높이 계산 */
	React.useEffect(() => {
    if (splitterRef.current) {
				let size = splitterRef.current?.props.panes[1].size??0;
				const number = parseInt(size.replace(/[^0-9]/g, ''));
				if(number > 0) {
					setImageListHeight(number-22);
				}
    }
	}, []);


	/* 이미지 리스트, 선택 이미지 변경 */
	React.useEffect(() => {
		if(images) {
			setImageList(images);
			if(images.length > 0) {
				setSelectImage(images[0]);
			}
		}
	},[images]);

	/* 선택된 이미지에 따른 선택 데이터 변경 */
	React.useEffect(() => {
		if(drawDataMode) {
			// 이미지에 drawInfo가 있으면 우선 사용 (Summary 페이지 등)
			if (selectImage?.drawInfo) {
				boardId ? setLocalSelectData(selectImage.drawInfo) : setSelectData(selectImage.drawInfo);
			} else {
				// 기존 방식: checkup3Data에서 가져오기
				const data = checkup3Data?.[currentSelectReportType]?.[selectImage?.filename] || null;
				boardId ? setLocalSelectData(data) : setSelectData(data);
			}
		}
	},[checkup3Data,currentSelectReportType,selectImage,boardId,drawDataMode]);


	//이미지 선택 변경
	const changeSelectImage = React.useCallback(
	(image) => {
		if(image) {
			setSelectImage(image);
			if(checkup3Data && checkup3Data[currentSelectReportType] && drawDataMode) {
				const data = checkup3Data[currentSelectReportType][image?.filename];
				// boardId 여부에 따라 적절한 상태 업데이트
				boardId ? setLocalSelectData(data) : setSelectData(data);
			}
		}
	},[setSelectImage,checkup3Data,currentSelectReportType,drawDataMode,boardId]);


	/* 이미지 리스트 변경 시 선택 이미지 변경 */
	React.useEffect(() => {
		if(selectImage?.filename){
			const image = imageList.find((image) => image?.filename === selectImage?.filename);
			setSelectImage(image);
		}
	},[imageList]);


	const onSplitterChange = (event) => {
		setSplitterPanes(event.newState);
		setChangeSizeToggle(!bChangeSizeToggle);
	};

	

	//이미지 리스트 변경 (DB에 바로 반영됨)
	const handleChangeImages = (images) => {
		if(updateData) {
      const body = {
        additional_image:isEmptyObject(images) ? null : JSON.stringify(images),
        checkup_result: isEmptyObject(checkup3Data?.checkup_result) ? null : JSON.stringify(checkup3Data?.checkup_result),
        consultant_messages: isEmptyObject(checkup3Data?.consultant_messages) ? null : JSON.stringify(checkup3Data?.consultant_messages),
        treatment_plan: isEmptyObject(checkup3Data?.treatment_plan) ? null : JSON.stringify(checkup3Data?.treatment_plan),
				checkup_status: checkup3Data?.checkup_status === 0 ? 1 : checkup3Data?.checkup_status
      }
      updateData({url:`/v1/dentist/checkup3-report/report/checkup/${checkup3Data?.id}`,body:body});
		}
	}


	return (
		<>
			<Splitter
				ref={splitterRef}
				style={{ 
					width: boardWidth? boardWidth: "100%", 
					height: boardHeight ? boardHeight : "100%",
					borderRadius: "12px",
					overflow: "hidden"
				}}
				panes={splitterPanes}
				onChange={onSplitterChange}
				orientation={panelOrientation}
				spacing={4}
			>

				{/* 선택 이미지 */}
				<div className="image-panel-container">
					<ImageBasicPanel 
						key={`${selectImage?.filename}_${currentSelectReportType}`}
						boardId={boardId}
						drawDataMode={drawDataMode}
						selectImage={selectImage} 
						editMode={drawEditMode} 
						imageSizeHeightBase={imageSizeHeightBase}
						pageType={pageType}
						imageWarnings={imageWarnings}
						placeholderImage={placeholderImage}
						selectData={boardId ? localSelectData : selectData}
						onDataChange={onDataChange}
						hideDrawingTools={hideDrawingTools}
						//imageSizeHeightBase={splitterPanes[1].collapsed?false:imageSizeHeightBase}
					/>
				</div>


				{/* 이미지 리스트 */}
				<CommonImageListPanel 
					images={imageList} 
					orientation={panelOrientation === "horizontal" ? "vertical" : "horizontal"} 
					overflow={"auto"} hAlign={'start'} vAlign={"top"} 
					layoutWidth={"100%"} layoutHeight={imageListHeight} 
					imageWidth={"auto"} imageHeight={`${imageListHeight}px`} //이미지 리스트의 높이 지정
					editMode={imageListEditMode}
					showZoom={showZoomEnable}
					onChangeSelectImage={changeSelectImage}
					onChangeImages={handleChangeImages}
					imagePath={imagePath}
					isShowFileName={isShowFileName}
				/>

			</Splitter>
			
			<style>{`
				.image-panel-container {
					display: flex;
					flex-direction: column;
					align-items: flex-start;
					justify-content: flex-start;
					width: 100%;
					height: 100%;
					overflow: auto;
				}
			`}</style>
		</>
	)
});