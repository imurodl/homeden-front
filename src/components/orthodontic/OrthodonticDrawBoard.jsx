/**
 * OrthodonticDrawBoard
 *-------------------------------------------------------------------------------------------
 * 교정일기 전용 이미지 보드
 * Checkup3DrawBoard를 기반으로 커스터마이징
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { Splitter } from "@progress/kendo-react-layout";
import { OrthodonticThumbnailList } from './OrthodonticThumbnailList';
import { ImageBasicPanel } from '../report3/ImageBasicPanel';
import { 
	useCheckup3DataStore,
	usePanelSizeChageStore, 
	useCheckup3SelectDataStore,
	useCheckup3CurrentSelectReportTypeStore
} from 'components/report3/useCheckup3Stores';
import { isEmptyObject } from 'libs';

export const OrthodonticDrawBoard = React.memo((props) => {
	const { 
		panes, panelOrientation, boardWidth, boardHeight, 
		drawEditMode, imageListEditMode, showZoomEnable, imagePath, imageSizeHeightBase,
		drawDataMode,
		images, 
		updateData,
		data,
		pageType,
		imageWarnings
	} = props;

	const {bChangeSizeToggle, setChangeSizeToggle} = usePanelSizeChageStore();
	const {checkup3Data} = useCheckup3DataStore();
	const {setSelectData} = useCheckup3SelectDataStore();
	const {currentSelectReportType, setCurrentSelectReportType} = useCheckup3CurrentSelectReportTypeStore();

	const [splitterPanes, setSplitterPanes] = React.useState(panes);
	const [selectImage, setSelectImage] = React.useState(images[0] || null);
	const [imageList, setImageList] = React.useState(images);
	const [imageListHeight, setImageListHeight] = React.useState(0);
	const splitterRef = React.useRef(null);

	// data가 전달된 경우 currentSelectReportType 설정
	React.useEffect(() => {
		if (data && !isEmptyObject(data)) {
			setCurrentSelectReportType('checkup_result');
		}
	}, [data, setCurrentSelectReportType]);

	/* 이미지 리스트 높이 계산 */
	React.useEffect(() => {
		if (splitterRef.current) {
			let size = splitterRef.current?.props.panes[1].size ?? 0;
			const number = parseInt(size.replace(/[^0-9]/g, ''));
			if(number > 0) {
				setImageListHeight(number - 22);
			}
		}
	}, []);

	/* 이미지 리스트, 선택 이미지 변경 */
	React.useEffect(() => {
		if(images) {
			setImageList(images);
			// 빈 이미지가 아닌 첫 번째 이미지 선택
			const firstValidImage = images.find(img => img.image_type !== 'empty') || images[0];
			setSelectImage(firstValidImage);
		}
	}, [images]);

	/* 선택된 이미지에 따른 선택 데이터 변경 */
	React.useEffect(() => {
		if(checkup3Data && checkup3Data[currentSelectReportType] && drawDataMode && selectImage) {
			setSelectData(checkup3Data[currentSelectReportType][selectImage?.filename]);
		}
	}, [checkup3Data, currentSelectReportType, selectImage, drawDataMode, setSelectData]);

	// 이미지 선택 변경
	const changeSelectImage = React.useCallback((image) => {
		if(image) {
			setSelectImage(image);
			if(checkup3Data && checkup3Data[currentSelectReportType] && drawDataMode) {
				setSelectData(checkup3Data[currentSelectReportType][image?.filename]);
			}
		}
	}, [checkup3Data, currentSelectReportType, drawDataMode, setSelectData]);

	/* 이미지 리스트 변경 시 선택 이미지 변경 */
	React.useEffect(() => {
		if(selectImage?.filename){
			const image = imageList.find((img) => img?.filename === selectImage?.filename);
			setSelectImage(image);
		}
	}, [imageList, selectImage?.filename]);

	const onSplitterChange = (event) => {
		setSplitterPanes(event.newState);
		setChangeSizeToggle(!bChangeSizeToggle);
	};

	// 이미지 리스트 변경 (DB에 바로 반영됨)
	const handleChangeImages = (images) => {
		setImageList(images);
		
		if(updateData && checkup3Data) {
			// checkup_image 형식으로 변환
			const checkupImageObj = {};
			images.forEach(img => {
				if (img.file_id && img.filename) {
					checkupImageObj[img.filename] = {
						file_id: img.file_id,
						file_url: img.file_url,
						size: img.size || ''
					};
				}
			});

			const body = {
				checkup_image: JSON.stringify(checkupImageObj),
				checkup_result: checkup3Data.checkup_result ? JSON.stringify(checkup3Data.checkup_result) : null,
				additional_image: checkup3Data.additional_image ? JSON.stringify(checkup3Data.additional_image) : null,
				consultant_messages: checkup3Data.consultant_messages ? JSON.stringify(checkup3Data.consultant_messages) : null,
				treatment_plan: checkup3Data.treatment_plan ? JSON.stringify(checkup3Data.treatment_plan) : null,
				checkup_status: checkup3Data.checkup_status === 0 ? 1 : checkup3Data.checkup_status
			};
			
			updateData({
				url: `/v1/dentist/checkup3-report/report/checkup/${checkup3Data.id}`,
				body: body
			});
		}
	};

	return (
		<>
			<Splitter
				ref={splitterRef}
				style={{ 
					width: boardWidth || "100%", 
					height: boardHeight || "100%",
					borderRadius: "12px",
					overflow: "hidden",
					backgroundColor: "#f9fafb"
				}}
				panes={splitterPanes}
				onChange={onSplitterChange}
				orientation={panelOrientation}
				spacing={4}
			>
				{/* 선택 이미지 - 메인 뷰 */}
				<div className="image-panel-container" style={{ backgroundColor: 'white' }}>
					<ImageBasicPanel 
						drawDataMode={drawDataMode}
						selectImage={selectImage} 
						editMode={drawEditMode} 
						showZoomEnable={showZoomEnable}
						imageSizeHeightBase={imageSizeHeightBase}
						imageWarnings={imageWarnings}
						drawEditMode={drawEditMode}
					/>
				</div>

				{/* 이미지 리스트 - 썸네일 */}
				<div style={{ 
					width: "100%", 
					height: imageListHeight, 
					backgroundColor: 'white',
					display: 'flex',
					alignItems: 'center'
				}}>
					<OrthodonticThumbnailList
						images={imageList}
						imagePath={imagePath}
						editMode={imageListEditMode}
						imageWidth="120px"
						imageHeight="90px"
						onChangeImages={handleChangeImages}
						onChangeSelectImage={changeSelectImage}
						orientation="horizontal"
					/>
				</div>
			</Splitter>
		</>
	);
});