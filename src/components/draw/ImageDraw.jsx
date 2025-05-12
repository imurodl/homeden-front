/**
 * ImageDraw
 *-------------------------------------------------------------------------------------------

 *-------------------------------------------------------------------------------------------
 */
import React, { forwardRef } from 'react';
import { Stage, Layer, Image, Group, Rect, Text } from 'react-konva';
import { cancelIcon, paperclipAltIcon, pencilIcon, downloadIcon,saveIcon } from '@progress/kendo-svg-icons';
import * as clipboard from "clipboard-polyfill";
import { 
	FloatingActionButton,
	Toolbar, 
	ToolbarItem, 
	ToolbarSeparator,
	Button, 
	ButtonGroup, 
	DropDownButton, 
	DropDownButtonItem, 
	SplitButton, 
	SplitButtonItem 
} from '@progress/kendo-react-buttons';
import { ColorPicker } from '@progress/kendo-react-inputs';
import {DrawShape} from './DrawShape';
import { drawItems } from 'data/defineDatas';
import { isEmptyObject } from 'libs';





const defaultColor = "rgba(255, 255, 255, 1)";
const Penitems = [
	{svgIcon: pencilIcon,text: 'Draw'}, 
	{svgIcon: cancelIcon,text: 'Delete'}
];


let addShapeData = null;
let currentdrawingLinePoints = null;
//let currentColor = defaultColor;




//현재 위치 좌표 및 크기 반환
const getCurrentPosition = (e,origin,scale) => {
	const pos = e.target.getStage().getPointerPosition();	
	const width = Math.round(100/scale);
	const height = Math.round(100/scale);
	const x = Math.round((pos.x - origin.x)/scale);
	const y = Math.round((pos.y - origin.y)/scale);
	return {pos, x, y, width, height};
}

//드로우 뷰어
export const ImageDraw = React.memo(
(props) => {

const {selectData, selectImage, drawSize, backImage, editMode, origin, backImageScale, onChangeData } = props;
const [selectedShapeId, setSelectedShapeId] = React.useState(null);
const stageRef = React.useRef(null);
const backImageRef = React.useRef(null);
const [drawData, setDrawData] = React.useState(selectData);
const [isDrawing, setIsDrawing] = React.useState(false);
const [currentColor, setCurrentColor] = React.useState(defaultColor);

React.useEffect(()=>{
	setDrawData(selectData);
	setIsDrawing(false);
	setCurrentColor(defaultColor);
},[selectData]);


//객체가 아닌 부분 클릭 -> 객체 선택 초기화
const stageClick = (e) => {
	if(e.target === stageRef.current || e.target === backImageRef.current) {
		setSelectedShapeId(null);
	}
}

const addShape = (shape) => {
	//{key,type}
	addShapeData = shape;
	currentdrawingLinePoints = null;
}

/* 마우스 이벤트 처리 */
//stage mouse down
const handleMouseDown = React.useCallback(
	(e) => {

		if(isDrawing) {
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
								stroke: currentColor??defaultColor,
								strokeWidth: 2,
								lineJoin: 'round'
						}
					}
				}
			);
			
			setDrawData(newDrawData);

		}
},[selectData,drawData, addShapeData, backImageScale,origin,isDrawing]);

//stage mouse move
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
},[selectData,drawData,backImageScale,origin]);

//stage mouse up
const handleMouseUp = () => {	
	currentdrawingLinePoints = null;
}

const changeItemData = (value,key,type) => {
	console.log("changeItemData", key, value);
	let newData = {...drawData, [key]: value};
	onChangeData(newData);
}


function downloadURI(uri, name) {
  var link = document.createElement('a');
  link.download = name;
  link.href = uri;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

const imageExport = () => {
	const uri = stageRef.current.toDataURL();
	console.log(uri);
	// we also can save uri as file
	downloadURI(uri, selectImage?.name? `${selectImage?.name}.png` : 'download.png');
};

//canvas 이미지를 클립보드에 복사
const getImageUrltoClipboard = async () => {
	try {
    const jpegURL = stageRef.current.toDataURL({
      mimeType: 'image/png',
      quality: 0.8
    });
    // 이미지를 blob으로 변환
    const response = await fetch(jpegURL);
    const blob = await response.blob();
 
    // 클립보드에 복사
		await clipboard.write([new ClipboardItem({ 'image/png': blob })]);

    console.log('이미지가 클립보드에 복사되었습니다.');
  } catch (error) {
    console.error('클립보드 복사 실패:', error);
  }
};

console.log("isDrawing",isDrawing);

return (
	<div className='imageDraw'>
		{/* 드로잉 툴바 */}
		<Toolbar 
			size="small" 
			style={{ 
				width: `auto`, 
				position:"absolute", 
				zIndex: 1,
				right: `16px`,
				top: `16px`,
				backgroundColor: "transparent",
			}}
			>

				<Button
					size="medium"
					className="k-toolbar-button"
					svgIcon={pencilIcon}
					title="드로우모드"
					togglable={true}
					selected={isDrawing}
					onClick={(e)=>{
						setIsDrawing(!isDrawing);
					}}
				/>
				<ColorPicker 
					className="px-1" 
					views={['palette', 'gradient']} 
					defaultValue={defaultColor}
					value={currentColor}
					onChange={(e)=>{
						setCurrentColor(e.value);
					}}
				/>
				<Button
					size="medium"
					className="k-toolbar-button"
					svgIcon={paperclipAltIcon}
					title="복사"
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
				/>
				<Button
					size="medium"
					className="k-toolbar-button"
					svgIcon={saveIcon}
					title="저장"
					onClick={(e)=>{
						onChangeData(drawData);
					}}
				/>

		</Toolbar>

		{/* 드로잉 영역 */}
		<Stage 
			ref={stageRef}
			width={drawSize.width} 
			height={drawSize.height} 
			style={{background:"black"}}
			onClick={stageClick}
			onTouchStart={stageClick}
			onMouseDown={handleMouseDown}
			onMousemove={handleMouseMove}
			onMouseup={handleMouseUp}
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
					{ drawData &&
						Object.entries(drawData).map(
							([key, value], index) => 	
								drawItems.includes(key) && Array.isArray(value) && value.length > 0 && (
								
								<Group key={index}>
								{
									value.map((data,i) => 
										data?.type ==="shape" && (
											<DrawShape 
												key={i}
												kind={key}
												data={data} 
												origin={origin} 
												id={`${key}-${i}`} 
												scale={backImageScale?.scale} 
												isEdit={editMode}
												isSelected={(`${key}-${i}` === selectedShapeId)?true:false}
												onSelect={(e)=>{
													setSelectedShapeId(e?.target?.attrs?.id??null);
												}}
												onChange={(newAttrs)=>{
													let shapes = drawData[key].slice();
													shapes[i] = {...shapes[i], value:{...shapes[i].value,shape_value:newAttrs}}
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
				}
			`}
		</style>
	</div>
)
});