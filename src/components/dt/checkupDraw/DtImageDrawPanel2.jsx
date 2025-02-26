/**
 * DtImageDrawPanel
 *-------------------------------------------------------------------------------------------
 * 이미지 드로우 판텔
 * orientation: "vertical","horizontal"
 * overflow: "unset","auto"
 * align:horizontal('start' | 'center' | 'end' | 'stretch')
 * align:vertical('top' | 'middle' | 'bottom' | 'stretch)
 *-------------------------------------------------------------------------------------------
 */
 import React, { forwardRef } from 'react';
 import { useLoginInfoStore,checkupStepMachine,isExistItemArray, useResizeObserver,isEmptyObject } from 'libs';
 import { Splitter, Card, CardTitle, CardActions, CardBody, CardHeader, GridLayout, GridLayoutItem} from "@progress/kendo-react-layout";
 import { Badge, BadgeContainer } from '@progress/kendo-react-indicators';
 import { Stage, Layer, Image, Group, Rect, Text } from 'react-konva';
 import Enumerable from "linq";
 import useImage from 'use-image';
 import { DR_CHECKUP_COLORS, drawItems, stringItems, boolItems  } from 'data/defineDatas';
 import { DtCheckupItem1 } from './DtCheckupItem1'
 import { DtCheckupItem2 } from './DtCheckupItem2'
 import { DtCheckupItem3 } from './DtCheckupItem3'

 import {DrawShape} from './DrawShape';

 const emptyIcon = "up.png";
 const panes = [
	{ },
	{ size: '380px', collapsible: true, resizable: false}
 ];
 
 const backimageSetFromHeight = true; //true:높이기준, false:넓이기준
 let historys = [];
 let historyStep = 0;
 let isDrawing = false;
 let addShapeData = null;
 let currentdrawingLine = null;

//드로우 뷰어
 export const DtImageDrawPanel2 = React.memo(
	(props) => {
	const {images, data, isLeftShow, selectImage, editMode} = props;
	const [horizontalPanes, setHorizontalPanes] = React.useState(panes);
	const [drawSize, setDrawSize] = React.useState({width:0,height:0});
	const drawRef = React.useRef(null);
	const stageRef = React.useRef(null);
	const backImageRef = React.useRef(null);
	const [backImage] = useImage(`${process.env.PUBLIC_URL}/front_resource/${selectImage.url??emptyIcon}`);
	const [totalData, setTotalData] = React.useState(null);
	const [selectedShapeId, setSelectedShapeId] = React.useState(null);
	//const [addShapeData, setAddShapeData] = React.useState(null);
	//const [isDrawing, setIsDrawing] = React.useState(false);

	//const [currentdrawingLine, setCurrentdrawingLine] = React.useState(null);


	//console.log("DtImageDrawPanel rendor",addShapeData);

	//초기작업
	React.useEffect(() => {
		console.log("init----------------")
		historys=[data];
		setTotalData(data);
		//console.log("historys",historys);
	},[]);	

	React.useEffect(() => {
		//console.log(isLeftShow);
		//console.log(drawRef?.current?.offsetWidth, drawRef?.current?.offsetHeight);
		setDrawSize({width:drawRef?.current?.offsetWidth??0, height:drawRef?.current?.offsetHeight??0});
	},[isLeftShow]);

	const selectData = React.useMemo( 
		() => {
			if(totalData) {
				console.log("totalData 변경 감지",selectImage,totalData);
				return totalData[selectImage?.name];
			}
			return {};
	}, [selectImage,totalData]);

	



	const { backImageWidth, backImageHeight, origin, backImageScale } = React.useMemo(() => {
		if (backImage) {

			let h = 0;
			let s = 1;
			let w = 0;
			if(backimageSetFromHeight) {
				/* 높이 기준 */
				h = Math.min(drawSize?.height, backImage?.height);
				s = Math.round((drawSize?.height / backImage?.height)*1000 )/1000;
				w = Math.round(h * (backImage?.width / backImage?.height));
			} else {
				/* 넓이 기준 */
				w = Math.min(drawSize?.width, backImage?.width);
				s = Math.round((drawSize?.width / backImage?.width)*1000 )/1000;
				h = Math.round(w * (backImage?.height / backImage?.width));
			}
			const x = Math.round((drawSize?.width-w)/2);
			const y = Math.round((drawSize?.height-h)/2);

			return { backImageWidth: w, backImageHeight: h, origin:{x:x,y:y}, backImageScale: s };
		} else {
			return { backImageWidth: 0, backImageHeight: 0, origin:{x:0,y:0}, backImageScale: 1};
		}
	}, [backImage, drawSize]);





    const onChange = (event) => {
		//setHorizontalPanes("onChange",event.newState);
    }

	//편집 히스토리 ----------------------------
	//초기화
	const init = () => {
		if(historyStep === 0) return;
		historyStep = 0;
		historys=[data];
		setTotalData(data);
    }
	//Undo
    const historyUndo = () => {
		if(historyStep === 0) return;
		historyStep -= 1;
		const previous = historys[historyStep];
		setTotalData(previous);
    }
	//Redo
    const historyRedo = () => {
		if(historyStep === historys.length - 1) return;
		historyStep += 1;
		const next = historys[historyStep];
		setTotalData(next);
    }
	//-----------------------------------------

    const changeItemData = (value,key,type) => {
		console.log("changeItemData", key, value);
		let newData = {...totalData, [selectImage?.name]:{...selectData, [key]: value} };
		//작업이력
		historys = historys.slice(0, historyStep + 1);
		historys = historys.concat([newData]);
		historyStep += 1;
		setTotalData(newData);
	}

	const addShape = (shape) => {
		//{key,type}
		addShapeData = shape;
		isDrawing = false;
		currentdrawingLine = null;
	}

	//객체가 아닌 부분 클릭 -> 객체 선택 초기화
	const stageClick = (e) => {
		//console.log(e);
		if(e.target === stageRef.current) {
			//console.log("스테이지");	
			setSelectedShapeId(null);
		} else if(e.target === backImageRef.current) {
			//console.log("이미지");
			setSelectedShapeId(null);
		}
	}
	//stage mouse down
	const handleMouseDown = React.useCallback(
		(e) => {
		
		//추가항목이 있으면 추가 처리
		if(addShapeData) {
			const pos = e.target.getStage().getPointerPosition();
			console.log("handleMouseDown",selectData[addShapeData.key]);

			const width = Math.round(100/backImageScale);
			let shape = {};
			if(addShapeData.type === "rect") {
				shape = {
					type: 'shape',  
					value: {
						shape_type: 'rectangle',
						shape_value: {
							//커서위치가 사각 중안에 오도록 생성 
							x: (pos.x - origin.x)/backImageScale-width/2,
							y: (pos.y - origin.y)/backImageScale-width/2,
							width: width,
							height: width,
						}						
					}
				}
				
			} else if(addShapeData.type === "circle") {
				shape = {
					type: 'shape',  
					value: {
						shape_type: 'Circle',
						shape_value: {
							x: (pos.x - origin.x)/backImageScale,
							y: (pos.y - origin.y)/backImageScale,
							width: width,
							height: width,
						}						
					}
				}
			} else if(addShapeData.type === "pen") {
				shape = {
					type: 'shape',  
					value: {
						shape_type: 'Line',
						shape_value: {
							points: [
								Math.round((pos.x - origin.x)/backImageScale),
								Math.round((pos.y - origin.y)/backImageScale)
							],
						}						
					}
				}
				isDrawing = true;
				currentdrawingLine = shape;
			}

			//추가
			if(!isEmptyObject(shape) && addShapeData.type !== "pen") {
				let shapes = selectData[addShapeData.key].slice();
				shapes.push(shape);
				changeItemData(shapes,addShapeData?.key,'shape' );		
				addShapeData = null;//추가 shape 초기화		
			}

		}
	  },[addShapeData, backImageScale,origin]);

	  
	//stage mouse move
	const handleMouseMove = //React.useCallback(
		(e) => {
		if (!isDrawing ) return;

		if (currentdrawingLine && !isEmptyObject(currentdrawingLine) && addShapeData) {
			const pos = e.target.getStage().getPointerPosition();
			
			let points = currentdrawingLine?.value?.shape_value?.points??null;
			if( points) {
				let lastPoints = points.concat([
					Math.round((pos.x - origin.x)/backImageScale),
					Math.round((pos.y - origin.y)/backImageScale)
				]);

				Enumerable.from(points).forEach(
					(value,index) => {
						console.log(index,value);
						 return value
						}
				);
				
				currentdrawingLine =  {
					...currentdrawingLine, 
					value: {
						shape_type: 'Line',
						shape_value: {
							points: lastPoints,
						}							
					}

				};
				let shapes = selectData[addShapeData?.key].slice();
				shapes.push(currentdrawingLine);
				changeItemData(shapes, addShapeData?.key, 'shape');
			}
		}
	};

	//stage mouse up
	const handleMouseUp = () => {
		console.log("handleMouseUp");

		if (isDrawing && currentdrawingLine && !isEmptyObject(currentdrawingLine) && addShapeData) {
			//let shapes = selectData[addShapeData?.key].slice();
			//shapes.push(currentdrawingLine);
			//console.log("---> ",shapes)
			//changeItemData(shapes, addShapeData?.key, 'shape');
			addShapeData = null;
		}
		isDrawing = false;
		currentdrawingLine = null;
	}

	
	
	return (
		<div className='DtImageDrawPanel' style={{width: "100%",height: "100%",}}>
			<Splitter
				style={{ width: "100%", height: "100%"}}
				panes={horizontalPanes}
				onChange={onChange}
			>
				{/*이미지 영역 (stage)*/}
				<div style={{display: "flex",flexDirection: "column",justifyContent: "center", height: "100%", background: "black" }} ref={drawRef} >
				{ 
					selectData && backImageWidth && (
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
									height={backImageHeight}
									width={backImageWidth}
									/>
								{/* 드로우 객체 */}
								{
									Object.entries(selectData).map(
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
															scale={backImageScale} 
															isEdit={editMode}
															isSelected={(`${key}-${i}` === selectedShapeId)?true:false}
															onSelect={(e)=>{
																//console.log(e);
																setSelectedShapeId(e?.target?.attrs?.id??null);
															}}
															onChange={(newAttrs)=>{
																console.log(newAttrs);
																let shapes = selectData[key].slice();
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
					)	
				}
				</div>

				{/*입력 영역 */}
				<div style={{height: "100%"}}>
					<Card style={{width: `100%`, height: `100%`}}>
						<CardHeader>
							타이틀
						</CardHeader>
						<CardBody className='py-0'style={{overflowY: 'auto'}} >
								<DtCheckupItem1 data={selectData} onAddShape={addShape}/>
								<DtCheckupItem2 data={selectData} onChange={changeItemData}/>
								<DtCheckupItem3 data={selectData} onChange={changeItemData}/>
						</CardBody>
						<CardActions>
{backImageScale}
						</CardActions>

					</Card>
				</div>

			</Splitter>
		</div>

	)
});