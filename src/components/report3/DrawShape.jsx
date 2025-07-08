/**
 * DrawShape
 *-------------------------------------------------------------------------------------------
 * DrawShape 객체 드로우
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { FloatingActionButton } from '@progress/kendo-react-buttons';
import { cancelIcon, editToolsIcon, plusIcon, userIcon } from '@progress/kendo-svg-icons';
import { Line, Image, Circle, Rect, Transformer, Text } from 'react-konva';
import Enumerable from "linq";
import useImage from 'use-image';
import { DR_CHECKUP_COLORS } from 'data/defineDatas';
import { useSelectShapeDataStore, useCheckup3DataStore, useCheckup3SelectDataStore, useCheckup3CurrentSelectReportTypeStore } from 'components/report3/useCheckup3Stores';


export const DRAW_INFO_ITEMS =["resin","inlay","crown","implant"];


//원점을 기준으로 x,y 좌표 변환
const getLinePoint = (points, origin, scale) => {	
	return Enumerable.from(points).select(
		(value,index)=>(index%2 === 0)? (origin.x + value*scale): (origin.y + value*scale)	
	).toArray()
}

//shape 속성 반환
const getShapeProps = (id, data, origin, scale, kind, selectImage) => {
	if (data && data?.value?.shape_type === "rectangle") {
		return {
			id: id,
			x: origin.x + (data?.value?.shape_value?.x * scale), 
			y: origin.y + (data?.value?.shape_value?.y * scale), 
			width: data?.value?.shape_value.width * scale, 
			height: data?.value?.shape_value.height * scale, 
			stroke: DR_CHECKUP_COLORS[kind]
		};
	} else if (data && data?.value?.shape_type === "circle") {
		return {
			id: id,
			x: origin.x + (data?.value?.shape_value?.x*scale), 
			y: origin.y + (data?.value?.shape_value?.y*scale), 
			//radius:(data?.value?.shape_value.radius)*scale, 
			width:(data?.value?.shape_value.width)*scale, 
			height:(data?.value?.shape_value.height)*scale, 
			stroke: DR_CHECKUP_COLORS[kind],
			strokeWidth: 3,
		};
	}else if (data && data?.value?.shape_type === "Line") {
		return {
			...data?.value?.shape_value,
			id: id,
			points: getLinePoint(data?.value?.shape_value?.points, origin, scale),
			//stroke: data?.value?.shape_value?.stroke,
			//strokeWidth: data?.value?.shape_value?.strokeWidth,
			//lineJoin: data?.value?.shape_value?.lineJoin,
		};
	} else {
		return { id: "", x: 0, y: 0, width: 0, height: 0};
	}
};

/* shape 요소 설정 */
const ShapeEl = React.memo((props) => {
	const {selectImage, data, shapeRef, trRef, id, isSelected, kind, shapeProps, isEdit, isDrawing, changeShape, deleteShape, 
		selectData: propsSelectData, selectShapeData: propsSelectShapeData, setSelectShapeData: propsSetSelectShapeData} = props;
	const {setSelectShapeData: globalSetSelectShapeData} = useSelectShapeDataStore();												//선택된 객체 데이터
	const {checkup3Data, setCheckup3Data} = useCheckup3DataStore();               //작업 원내검진 데이터
	const {selectData: globalSelectData} = useCheckup3SelectDataStore();          //선택된 리포트(이미지 단위) 데이터
	const {currentSelectReportType} = useCheckup3CurrentSelectReportTypeStore(); 	//선택된 리포트 타입
	const [deleteIcon] = useImage(`${process.env.PUBLIC_URL}/front_resource/delete.png`);
	const [showDeleteButton, setShowDeleteButton] = React.useState(isSelected?true:false);
	
	// props로 받은 것들이 있으면 사용, 없으면 전역 상태 사용
	const selectData = propsSelectData !== undefined ? propsSelectData : globalSelectData;
	const setSelectShapeData = propsSetSelectShapeData || globalSetSelectShapeData;


	/* 선택된 shape에 대한 이벤트 처리 */
	const click = (e) => {
		// 우클릭인 경우 이벤트 처리하지 않음
		if (e.evt && e.evt.button === 2) {
			return;
		}
		if(kind !== "etc" && !isDrawing	) {
			// 이미 선택된 상태에서 다시 터치/클릭하면 항목 변경
			if (isSelected && isEdit) {
				// 항목 변경 로직 (handleContextMenu의 로직 재사용)
				handleItemChange();
			} else {
				// 처음 터치/클릭 시 선택
				setShowDeleteButton(true);
				setSelectShapeData({key:kind, id:e?.target?.attrs?.id, data:data});
			}
		}
	}
	const dragStart = (e) => {
		setShowDeleteButton(false); //드래그 시 삭제 버튼 숨김
	}
	const dragEnd = (e) => {
		setShowDeleteButton(true);
		changeShape(e);
	}

	/* 항목 변경 함수 (터치/클릭용) */
	const handleItemChange = () => {
		/* 검진데이터 타입이 ai_report 인 경우 이벤트 처리 하지 않음 */
		if(currentSelectReportType === "ai_report") return;

		//선택 아이템 이동 (선택 아이템 삭제 후 다음 이이템으로 추가)
		const index = id.split('-')[1];
		let currentShapes = selectData[kind].slice();
		currentShapes.splice(Number(index), 1);

		let nextIndex = DRAW_INFO_ITEMS.indexOf(kind) + 1;
		nextIndex = (nextIndex > DRAW_INFO_ITEMS.length - 1) ? 0 : nextIndex;

		const nextKind = DRAW_INFO_ITEMS[nextIndex];
		if(nextKind) {
			let nesxtShapes = selectData[nextKind].slice();
			nesxtShapes.push(data);
			setSelectShapeData({key:nextKind, id:`${nextKind}-${nesxtShapes.length-1}`, data:data});

			let newCheckup3Data = {
				...checkup3Data,
				[currentSelectReportType]: {
					...checkup3Data[currentSelectReportType],
					[selectImage?.filename]: {...selectData, [kind]:currentShapes, [nextKind]:nesxtShapes}
				}
			};
			setCheckup3Data(newCheckup3Data);
		}
	}

	/* 우클릭 이벤트 처리 (shape 검진데이터 아이템 교체)*/
	const handleContextMenu = (e) => {
		e.evt.preventDefault(); // 기본 우클릭 메뉴 방지
		handleItemChange();
	}

  /* 선택된 shape에 대한 속성 설정 */
	const shapeElProps = {
		ref: shapeRef,
		onClick: click,
		onTap: click,
		onContextMenu: handleContextMenu,
		draggable: isEdit && isSelected,
		onDragStart: dragStart,
		onDragEnd: dragEnd,
		onTransformStart: dragStart,
		onTransformEnd: dragEnd,
		shadowBlur:10
	}
 
  /* 선택된 shape에 대한 삭제 원 설정 */
	const getDeletecircleShape = () => {
		return {
			visible:isSelected,
			width:20,
			height:20,
			x: (data?.value?.shape_type === "rectangle")? shapeProps.x + shapeProps.width: 
			(data?.value?.shape_type === "circle") ? shapeProps.x + shapeProps.width/2 : 0,
	 		y: (data?.value?.shape_type === "rectangle")? shapeProps.y: 
			(data?.value?.shape_type === "circle") ? shapeProps.y - shapeProps.width/2 : 0,
		 fill: '#000000',
		}
	}

  /* 선택된 shape에 대한 삭제 아이콘 설정 */
	const getDeleteIconShape = () => {
		return {
			visible:isSelected,
			image:deleteIcon,
			width:10,
			height:10,
			x: (data?.value?.shape_type === "rectangle")? shapeProps.x + shapeProps.width -5: 
			(data?.value?.shape_type === "circle") ? (shapeProps.x + shapeProps.width/2)-5 : 0,
	 		y: (data?.value?.shape_type === "rectangle")? shapeProps.y -5 : 
			(data?.value?.shape_type === "circle") ? (shapeProps.y - shapeProps.width/2) - 5 : 0,
	 	}
	}

	/* 선택된 shape에 대한 kind 표시 설정 */
	const getKindTextShape = () => {
		let textHeight = shapeProps.height/5;
		// implant는 IM으로 표시, 나머지는 첫글자만 대문자로
		const text = kind === 'implant' ? 'IM' : kind.charAt(0).toUpperCase();
		// IM은 두 글자이므로 더 넓은 공간 필요
		let textWidth = kind === 'implant' ? shapeProps.width/3 : shapeProps.width/5;

		// 도형의 중앙 좌표 계산
		let centerX, centerY;
		if (data?.value?.shape_type === "rectangle") {
			centerX = shapeProps.x + (shapeProps.width / 2);
			centerY = shapeProps.y + (shapeProps.height / 2);
		} else if (data?.value?.shape_type === "circle") {
			centerX = shapeProps.x;
			centerY = shapeProps.y;
		} else {
			centerX = 0;
			centerY = 0;
		}

		return {
			visible: isSelected,
			text: text,
			fontSize: textHeight,
			fontFamily: 'Arial',
			fill: 'white',
			x: centerX,
			y: centerY,
			offsetX: textWidth / 2,  // 텍스트 너비의 절반만큼 왼쪽으로 이동
			offsetY: textHeight / 2, // 텍스트 높이의 절반만큼 위로 이동
			align: 'center',         // 수평 중앙 정렬
			verticalAlign: 'middle', // 수직 중앙 정렬
			width: textWidth,        // 텍스트 영역 너비
			height: textHeight,      // 텍스트 영역 높이
			listening: false         // 텍스트 클릭 이벤트 무시 (사각형 클릭이 가능하도록)
		}
	}

  /* 선택된 shape에 대한 Transformer 설정 */
	const getTransAnchors = (type) => {
		if(type === "rectangle") {
			return [
				"top-left",
				"top-center",
				"middle-left",
				"middle-right",
				"bottom-left",
				"bottom-right",
				"bottom-center",
				]

		} else if(type === "circle") {
			return [
				"top-left",		
				"bottom-left",
				"bottom-right",
				]
		} else if(type === "Line") {
			return [
				"top-left",
				"top-center",
				"middle-left",
				"middle-right",
				"bottom-left",
				"bottom-right",
				"bottom-center",
				]
		}
		return [];
	}

	const handleDelete = (e) => {
		e.cancelBubble = true;
		deleteShape(e);
	}

	return (
		<>
		{
			(data?.value?.shape_type === "rectangle") ? (<Rect {...shapeProps} {...shapeElProps} hitStrokeWidth={20}/>) :
			(data?.value?.shape_type === "circle") ? (<Circle {...shapeProps} {...shapeElProps} hitStrokeWidth={20}/>) : 
			(data?.value?.shape_type === "Line") ? (<Line {...shapeProps} {...shapeElProps} hitStrokeWidth={10}/>): null
	    }
		{
			isEdit && isSelected  && showDeleteButton && (
				<>
				<Circle {...getDeletecircleShape()} onClick={handleDelete} onTap={handleDelete}/>
				<Image {...getDeleteIconShape()} onClick={handleDelete} onTap={handleDelete}/>
				<Text {...getKindTextShape()}/>
				</>
			)
		}				
		{	
			isEdit && isSelected && (
				<Transformer
					ref={trRef}
					rotateEnabled={false}
					flipEnabled={false}
					boundBoxFunc={(oldBox, newBox) => {
						// limit resize
						if (Math.abs(newBox.width) < 5 || Math.abs(newBox.height) < 5) {
							return oldBox;
						}
						return newBox;
					}}
					anchorFill={DR_CHECKUP_COLORS[kind]}
					anchorStroke={DR_CHECKUP_COLORS[kind]}
					anchorCornerRadius={8}
					borderStroke="transparent"
					enabledAnchors={getTransAnchors(data?.value?.shape_type)}
				/>
			)
		}
		</>
	);
});





export const DrawShape = React.memo(
	(props) => {
	const {selectImage, kind, data, origin, id, scale, isSelected, isEdit, isDrawing, setIsDrawing, onChange, onDelete, 
		selectData, selectShapeData, setSelectShapeData} = props;
	const shapeRef = React.useRef();
	const trRef = React.useRef();


	const shapeProps = React.useMemo( 
		() => {
			return getShapeProps(id, data, origin, scale, kind, selectImage);
	}, [
		data, 
		origin, 
		scale,
		selectImage,
		data?.value?.shape_type === 'Line' ? data?.value?.shape_value?.points?.length : undefined
	]);



	
	//객체 수정 -----------------------------------------------------
	//RECT attr
	const rectShape = React.useCallback(
		 (node, scaleX, scaleY) => {
			return {
				x: Math.round( (node.x() - origin.x) / scale),
				y: Math.round( (node.y() - origin.y) / scale),
				width: Math.round((node.width() * scaleX) / scale),
				height: Math.round((node.height() * scaleY) / scale)

			}
	},[origin,scale]);
	//circle attr
	const circleShape = React.useCallback(
		(node, scaleX, scaleY) => {
			return {
				x: Math.round( (node.x() - origin.x) / scale),
				y: Math.round( (node.y() - origin.y) / scale),
				//radius: Math.round((node.radius() * scaleX) / scale),
				width: Math.round((node.width() * scaleX) / scale),
				height: Math.round((node.height() * scaleY) / scale)
			}
	},[origin,scale]);

	/* 선택 shape 속성 변경 */
	const changeShape = (e) => {
		const node = shapeRef.current; //or e.target
		const scaleX = node.scaleX();
		const scaleY = node.scaleY();
		node.scaleX(1);
		node.scaleY(1);

		if (data && data?.value?.shape_type === "rectangle") {
			onChange( rectShape(node,scaleX,scaleY) );	
		} else if(data && data?.value?.shape_type === "circle") {
			onChange( circleShape(node,scaleX,scaleY) );	
		} else {
			onChange( {...shapeProps});
		}
	}
	//------------------------------------------------------------------

	
	/* 선택 shape에 대한 Transformer 설정 */
	React.useEffect(() => {
		if (isSelected && isEdit) {
			if(trRef.current) {
				trRef.current.nodes([shapeRef.current]);
				trRef.current.getLayer().batchDraw();
			}
		} 
	}, [isSelected]);



	return (
		<ShapeEl 
			{...props} shapeRef={shapeRef} trRef={trRef}
			shapeProps={shapeProps} 
			changeShape={changeShape} 
			deleteShape={onDelete}
			selectData={selectData}
			selectShapeData={selectShapeData}
			setSelectShapeData={setSelectShapeData}
		/>
	);



});