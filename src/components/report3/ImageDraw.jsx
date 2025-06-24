/**
 * ImageDraw
 *-------------------------------------------------------------------------------------------

 *-------------------------------------------------------------------------------------------
 */
import React, { forwardRef } from 'react';
import { Stage, Layer, Image, Group, Rect, Text } from 'react-konva';
import { cancelIcon, paperclipAltIcon, pencilIcon, downloadIcon,saveIcon,eraserOutlineIcon, eyeIcon, eyeSlashIcon, arrowRotateCcwIcon, shapesIcon } from '@progress/kendo-svg-icons';
import * as clipboard from "clipboard-polyfill";
import { 
	Toolbar, 
	Button,
	DropDownButton
} from '@progress/kendo-react-buttons';
import { ColorPicker } from '@progress/kendo-react-inputs';
import { DrawShape } from './DrawShape';
import { drawItems, DRAW_INFO_ITEMS } from 'data/defineDatas';
import { isEmptyObject } from 'libs';
import { MessageDialog } from 'components/common/MessageDialog';
import { 
	useCheckup3DataStore,
	useCheckup3SelectDataStore, 
	useAddNewReportItemStore, 
	useSelectShapeDataStore, 
	useDrawWorkDataStore ,
	useCheckup3CurrentSelectReportTypeStore
} from 'components/report3/useCheckup3Stores'


const defaultColor = "rgba(255, 255, 255, 1)";
const Penitems = [
	{svgIcon: pencilIcon,text: 'Draw'}, 
	{svgIcon: cancelIcon,text: 'Delete'}
];


let currentdrawingLinePoints = null;
const BASIC_WIDTH = 450;
const BASIC_HEIGHT = 450;


//현재 위치 좌표 및 크기 반환
const getCurrentPosition = (e,origin,scale) => {
	const pos = e.target.getStage().getPointerPosition();	
	const width = BASIC_WIDTH;
	const height = BASIC_HEIGHT;
	const x = Math.round((pos.x - origin.x)/scale);
	const y = Math.round((pos.y - origin.y)/scale);
	return {pos, x, y, width, height};
}


//드로우 뷰어
export const ImageDraw = React.memo(
(props) => {

const {
	drawDataMode,
	selectImage, 
	drawSize, backImage, editMode, origin, backImageScale,
	pageType
} = props;


const stageRef = React.useRef(null);
const backImageRef = React.useRef(null);
const [drawData, setDrawData] = React.useState();

const {checkup3Data, setCheckup3Data} = useCheckup3DataStore();             //작업 원내검진 데이터
const {selectData} = useCheckup3SelectDataStore();            							//선택된 리포트(이미지 단위) 데이터
const {addNewReportItem, setAddNewReportItem} = useAddNewReportItemStore(); //추가 리포트 아이템
const {selectShapeData, setSelectShapeData} = useSelectShapeDataStore();		//선택된 객체 데이터
const {drawWorkData, setDrawWorkData} = useDrawWorkDataStore();							//드로우 작업 내용
const {currentSelectReportType} = useCheckup3CurrentSelectReportTypeStore(); //선택된 리포트 타입

const [isDrawing, setIsDrawing] = React.useState(false);
const [currentDrawColor, setCurrentDrawColor] = React.useState(defaultColor);
const [showShapes, setShowShapes] = React.useState(true);
const [msg, setMsg] = React.useState({ visible: false });
const [selectedDrawItem, setSelectedDrawItem] = React.useState(null);

// 검출 항목 선택 핸들러를 먼저 정의
const handleDrawItemSelect = (item) => {
	console.log('Selected draw item:', item);
	setSelectedDrawItem(item);
	// 선택된 객체 초기화
	setSelectShapeData(null);
	// 선택된 항목으로 새 박스 그리기 모드 설정
	setAddNewReportItem({ key: item, type: 'rect' });
	// 펜 모드 해제
	setIsDrawing(false);
	if(drawDataMode) {
		setDrawWorkData({
			...drawWorkData,
			isDrawing: false,
		});
	}
};

// 검출 항목 드롭다운 메뉴 아이템
const drawItemsMenu = DRAW_INFO_ITEMS.map(item => ({
	text: item === 'resin' ? '레진' : 
		  item === 'inlay' ? '인레이' : 
		  item === 'crown' ? '크라운' : 
		  item === 'implant' ? '임플란트' : item,
	value: item
}));



React.useEffect(()=>{
	if(drawDataMode) {
		setDrawData(selectData);
		setDrawWorkData({
			...drawWorkData,
			isDrawing:false,
			currentDrawColor: defaultColor
		});
	}
	setCurrentDrawColor(defaultColor);
	setIsDrawing(false);
},[selectData,drawDataMode,currentSelectReportType]);


//객체가 아닌 부분 클릭 -> 객체 선택 초기화
const stageClick = (e) => {
	if(e.target === stageRef.current || e.target === backImageRef.current) {
		setSelectShapeData(null);
	}
}


/* 마우스 이벤트 처리 DOWN*/
const handleMouseDown = React.useCallback(
	(e) => {
		console.log('Mouse down - addNewReportItem:', addNewReportItem, 'isDrawing:', isDrawing, 'selectShapeData:', selectShapeData);

		/* 선택된 객체가 있으면 처리 안함 */
		if(selectShapeData) {
			console.log('Shape already selected, returning');
			return;
		}
		

		if(isDrawing) {
			/* 펜모드 */
			// 현재 위치 좌표 및 크기 반환
			const { x, y } = getCurrentPosition(e,origin,backImageScale?.scale );
			currentdrawingLinePoints = [x,y];
		
			let newDrawData = {...drawData};
			//etc 키가 없으면 생성
			if(!drawData) {
				newDrawData = {etc:[]};
			}
			if(!newDrawData['etc']) {
				newDrawData = {...newDrawData, ['etc']:[]};
			}
			//Line Shape 추가
			newDrawData['etc'].push(
				{
					type: 'shape',  
					value: {
						shape_type: 'Line',
						shape_value: {
								points: currentdrawingLinePoints,
								stroke: currentDrawColor??defaultColor,
								strokeWidth: 2,
								lineJoin: 'round'
						}
					}
				}
			);
			setDrawData(newDrawData);

		} else {
			/* 펜모드 아닐 경우 추가 */
			if(addNewReportItem) {
				console.log('Adding new item:', addNewReportItem);
				let shape = {};
				const { x, y, width, height } = getCurrentPosition(e,origin,backImageScale?.scale );
				if(addNewReportItem?.type === "rect") {
					shape = {
						type: 'shape',  
						value: {
							shape_type: 'rectangle',
							shape_value: {
								//커서위치가 사각 중안에 오도록 생성 
								x: x - width/2,
								y: y - width/2,
								width: width,
								height: height,
							}						
						}
					}
				} else if(addNewReportItem?.type === "circle") {
					shape = {
						type: 'shape',  
						value: {
							shape_type: 'circle',
							shape_value: {
								x: x,
								y: y,
								width: width,
								height: height,
							}						
						}
					}
				}

				// drawDataMode에 따라 다르게 처리
				if (drawDataMode) {
					// drawDataMode가 true일 때
					let newDrawData = {...(drawData || {})};
					if (!newDrawData[addNewReportItem?.key]) {
						newDrawData[addNewReportItem?.key] = [];
					}
					newDrawData[addNewReportItem?.key] = [...newDrawData[addNewReportItem?.key], shape];
					setDrawData(newDrawData);
					changeItemData(newDrawData[addNewReportItem?.key], addNewReportItem?.key, 'shape');
				} else {
					// drawDataMode가 false일 때
					let newDrawData = {...(drawData || {})};
					if (!newDrawData[addNewReportItem?.key]) {
						newDrawData[addNewReportItem?.key] = [];
					}
					newDrawData[addNewReportItem?.key] = [...newDrawData[addNewReportItem?.key], shape];
					setDrawData(newDrawData);
				}
			}
		}
},[drawData, addNewReportItem, backImageScale,origin,isDrawing,currentDrawColor,selectShapeData,selectData]);


/* 마우스 이벤트 처리 MOVE */
const handleMouseMove = React.useCallback(
	(e) => {
		if (!isDrawing ) return;
		if (currentdrawingLinePoints && !isEmptyObject(currentdrawingLinePoints) ) {

			// 현재 위치 좌표 및 크기 반환
			const { x, y } = getCurrentPosition(e,origin,backImageScale?.scale );
			currentdrawingLinePoints.push(x,y);
			let lastLineShape = drawData['etc'].pop();
			lastLineShape.value.shape_value.points = currentdrawingLinePoints;
			drawData['etc'] = [
				...drawData['etc'], // 기존 배열의 요소들
				lastLineShape // 수정된 마지막 요소
			];

			setDrawData({...drawData});
		}
},[drawData,backImageScale,origin]);

/* 마우스 이벤트 처리 UP */
const handleMouseUp = () => {	
	currentdrawingLinePoints = null;
	setAddNewReportItem(null); //초기화		
}

const handleContextMenu = (e) => {
	e.evt.preventDefault(); // 기본 우클릭 메뉴 방지
}	

/* 아이템 데이터 변경 (추가, 이동, 크기 변경, 삭제) */
const changeItemData = (value,key,type) => {	
	if(drawDataMode) {
		let newData = {...drawData, [key]: value};
		// pageType이 consultant인 경우 checkup_result에 직접 저장
		if (pageType === 'consultant') {
			let newCheckup3Data = {
				...checkup3Data,
				checkup_result: {
					...checkup3Data?.checkup_result,
					[selectImage?.filename]: newData
				}
			};
			setCheckup3Data(newCheckup3Data);
		} else if (currentSelectReportType) {
			// 기존 로직 (checkup 페이지)
			let newCheckup3Data = {
				...checkup3Data,
				[currentSelectReportType]: {
					...checkup3Data[currentSelectReportType],
					[selectImage?.filename]: newData
				}
			};
			setCheckup3Data(newCheckup3Data);
		}
	}
}


/* 툴바 이벤트 처리 */
function downloadURI(uri, name) {
  var link = document.createElement('a');
  link.download = name;
  link.href = uri;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}



/* 이미지 다운로드 */
const imageExport = () => {
	const uri = stageRef.current.toDataURL();
	//console.log(uri);
	// we also can save uri as file
	downloadURI(uri, selectImage?.filename? `${selectImage?.filename}.jpeg` : 'download.jpeg');
};

/* canvas 이미지를 클립보드에 복사 */
const getImageUrltoClipboard = async () => {
	
	/*try {

    const jpegURL = stageRef.current.toDataURL({
      mimeType: 'image/png',
    	quality: 0.8
    });

    // 이미지를 blob으로 변환
    const response = await fetch(jpegURL);
    const blob = await response.blob();
 
    // 클립보드에 복사
		await clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  } catch (error) {
    console.error('클립보드 복사 실패:', error);
  }*/

};

/* 펜 드로잉 삭제 */
const eraseDrawingData = () => {
	setDrawData({...drawData, etc:[]}); //외부 변경
	setIsDrawing(false);
	setCurrentDrawColor(defaultColor);
	if(drawDataMode) {
		setDrawWorkData({
			...drawWorkData,
			isDrawing:false,
		});
	}
}

/* 의사 수정 도형 모두 초기화 -> AI 검출 결과로 복원 */
const resetToAIResult = () => {
	if (drawDataMode && currentSelectReportType === 'checkup_result') {
		// 확인 메시지 다이얼로그 표시
		setMsg({
			visible: true,
			title: "AI 검출 결과로 복원",
			msg: "AI 검출 결과로 복원하시겠습니까?\n의사가 수정한 모든 내용이 사라집니다.",
			isConfirm: true,
			onOk: () => {
				// AI 검출 결과 데이터 가져오기
				const aiReportData = checkup3Data?.ai_report?.[selectImage?.filename];
				
				if (aiReportData) {
					// AI 검출 결과 데이터를 의사 검진 결과에 복사
					const newCheckup3Data = {
						...checkup3Data,
						[currentSelectReportType]: {
							...checkup3Data[currentSelectReportType],
							[selectImage?.filename]: { ...aiReportData }
						}
					};
					
					// 상태 업데이트
					setCheckup3Data(newCheckup3Data);
					setDrawData({ ...aiReportData });
					
					// 선택된 도형 초기화
					setSelectShapeData(null);
				} else {
					// AI 검출 결과가 없는 경우 메시지 표시
					setMsg({
						visible: true,
						title: "알림",
						msg: "AI 검출 결과가 없습니다.",
						isSuccess: false
					});
				}
			}
		});
	}
}


let toolbarStyle = {
	width: `auto`,
	position:"absolute", 
	zIndex: 1,
	right: `16px`,
	top: `16px`,
	backgroundColor: "transparent",
}

const getToolbarStyle = () => {
	if(selectImage?.filename === "mandible") {
		/* 하악 이미지 툴바 위치 변경 (하단) */
		return {
			width: `auto`,
			position:"absolute", 
			zIndex: 1,
			right: `16px`,
			bottom: `0px`,
			backgroundColor: "transparent",
		};
	} else {
		return {
			width: `auto`,
			position:"absolute", 
			zIndex: 1,
			right: `16px`,
			top: `0px`,
			backgroundColor: "transparent",
		};
	}
}

// 검출추가 버튼 전용 스타일
const getDetectionButtonStyle = () => {
	if(selectImage?.filename === "mandible") {
		/* 하악 - 좌측 하단 */
		return {
			position:"absolute", 
			zIndex: 2,
			left: `16px`,
			bottom: `4px`,
		};
	} else {
		/* 상악 - 좌측 상단 */
		return {
			position:"absolute", 
			zIndex: 2,
			left: `16px`,
			top: `4px`,
		};
	}
}

return (
	<div className='imageDraw' style={{position: "relative", width: "100%", height: "auto", minHeight: "100%", display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "flex-start", overflow: "hidden"}}>
		{/* 메시지 다이얼로그 */}
		<MessageDialog msg={msg} setMsg={setMsg} onOk={() => setMsg({ visible: false })} />
		
		{/* 검출 항목 추가 드롭다운 - drawDataMode가 true일 때만 표시 (구강 이미지에만 표시, 엑스레이 제외) */}
		{drawDataMode && ((pageType === 'consultant' && editMode) || pageType === 'checkup') ? (
			<div style={{...getDetectionButtonStyle()}}>
				<DropDownButton
					size="medium"
					className="k-toolbar-button detection-button"
					svgIcon={shapesIcon}
					text="검출 추가"
					items={drawItemsMenu}
					title="새로운 검출 박스 추가"
					onItemClick={(e) => handleDrawItemSelect(e.item.value)}
				/>
			</div>
		) : null}
		
		{/* 드로잉 툴바 */}
		<Toolbar 
			size="small" 
			style={{...getToolbarStyle()}}
			>
				<Button
					size="medium"
					className="k-toolbar-button"
					svgIcon={pencilIcon}
					title="드로우모드"
					togglable={true}
					selected={isDrawing}
					onClick={(e)=>{
						if(drawDataMode) {
							setDrawWorkData({
								...drawWorkData,
								isDrawing:!drawWorkData?.isDrawing,
							});
						}
						setIsDrawing(!isDrawing);
						// 검출 추가 모드 해제
						setAddNewReportItem(null);
					}}
				/>
				<ColorPicker 
					className="px-1" 
					views={['palette', 'gradient']} 
					defaultValue={defaultColor}
					value={drawWorkData?.currentDrawColor??defaultColor}
					onChange={(e)=>{
						if(drawDataMode) {
							setDrawWorkData({
								...drawWorkData,
								currentDrawColor:e.value
							});
						}
						setCurrentDrawColor(e.value);
					}}
				/>
				<Button
					size="medium"
					className="k-toolbar-button"
					svgIcon={eraserOutlineIcon}
					title="드로잉 삭제"
					onClick={() => {
						eraseDrawingData();
						// 검출 추가 모드 해제
						setAddNewReportItem(null);
					}}
				/>
				<Button
					size="medium"
					className="k-toolbar-button"
					svgIcon={showShapes ? eyeIcon : eyeSlashIcon}
					title={showShapes ? "박스 숨기기" : "박스 표시하기"}
					togglable={true}
					selected={!showShapes}
					onClick={() => {
						setShowShapes(!showShapes);
						// 검출 추가 모드 해제
						setAddNewReportItem(null);
					}}
				/>
				{/* 초기화 버튼은 pageType이 'checkup'인 경우에만 표시 */}
				{pageType === 'checkup' && (
					<Button
						size="medium"
						className="k-toolbar-button"
						svgIcon={arrowRotateCcwIcon}
						title="AI 검출 결과로 복원"
						onClick={resetToAIResult}
					/>
				)}
				{/*<Button
					size="medium"
					className="k-toolbar-button"
					svgIcon={paperclipAltIcon}
					title="클립보드 복사"
					onClick={(e)=>{
						getImageUrltoClipboard();
					}}
				/>
				<Button
					size="medium"
					className="k-toolbar-button"
					svgIcon={downloadIcon}
					title="다운로드"
					onClick={(e)=>{
						imageExport();
					}}
				/>*/}
				

		</Toolbar>

		{/* 드로잉 영역 */}
		<Stage 
			ref={stageRef}
			width={drawSize.width-1} 
			height={drawSize.height-1} 
			style={{background:"black"}}
			onClick={stageClick}
			onTap={stageClick}
			onTouchStart={handleMouseDown}
			onTouchMove={handleMouseMove}
			onTouchEnd={handleMouseUp}
			onMouseDown={handleMouseDown}
			onMouseMove={handleMouseMove}
			onMouseUp={handleMouseUp}
			onContextMenu={handleContextMenu}
		>
			<Layer>
				{/* 배경이미지 */}
				 <Image
					ref={backImageRef}
					image={backImage}
					x={origin.x}
					y={origin.y}
					width={backImageScale?.width}
					height={backImageScale?.height}
				/>
					{/* 드로우 객체 */}
					{ drawData && showShapes &&
						Object.entries(drawData).map(
							([key, value], index) => 	
								drawItems.includes(key) && Array.isArray(value) && value.length > 0 && (
								
								<Group key={index}>
								{
									value.map((data,i) => 
										data?.type === "shape" && (
											<DrawShape
												selectImage={selectImage}
												key={i}
												kind={key}
												data={data} 
												origin={origin} 
												id={`${key}-${i}`} 
												scale={backImageScale?.scale} 
												isEdit={editMode}
												isDrawing={isDrawing}
												setIsDrawing={setIsDrawing}
												isSelected={(`${key}-${i}` === selectShapeData?.id)?true:false}
												onChange={(newAttrs)=>{
													/* 위치 , 크기 변경 */
													let shapes = drawData[key].slice();
													shapes[i] = {...shapes[i], value:{...shapes[i].value,shape_value:newAttrs}}
													changeItemData(shapes, key, 'shape');
												}}
												onDelete={(e)=>{
													/* 삭제 */
													let shapes = drawData[key].slice();
													shapes.splice(i, 1);
													changeItemData(shapes, key, 'shape');
												}}
											/>
										)
									)
								}
								</Group>
								
							)
						)
					}

			</Layer>	
		</Stage>
		<style>
			{`
				.imageDraw{
					.k-fab-icon { 
						padding: 0 !important;
					}
					
					.detection-button {
						background-color: white !important;
						border: 1px solid #e0e0e0 !important;
						box-shadow: 0 2px 4px rgba(0,0,0,0.1) !important;
						&:hover {
							background-color: #f5f5f5 !important;
						}
					}
				}
			`}
		</style>
	</div>
)
});