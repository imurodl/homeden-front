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
 import { Line, Image, Circle, Rect, Transformer, Group } from 'react-konva';
 import Enumerable from "linq";
 import useImage from 'use-image';
 import { DR_CHECKUP_COLORS } from 'data/defineDatas';




const ShapeEl = React.memo(
	(props) => {

	const {data, origin, id, scale, shapeRef, trRef, kind, shapeProps, showDeleteButton, setShowDeleteButton, isSelected, isEdit, onSelect, changeShape} = props;
	const [deleteIcon] = useImage('./front_resource/delete.png');

	console.log("*********",data, shapeProps);

	const click = (e) => {
		setShowDeleteButton(true);
		onSelect(e);
	}
	const hideDeleteButton = () => {
		setShowDeleteButton(false)
	}

	const shapeElProps = {
		ref: shapeRef,
		onClick: click,
		onTap: click,
		draggable: isEdit && isSelected,
		onDragStart: hideDeleteButton,
		onDragEnd: changeShape,
		onTransformStart: hideDeleteButton,
		onTransformEnd: changeShape,
		shadowBlur:10
	}

	const deleteCircleShape = {
		visible:isSelected,
		width:20,
		height:20,
		x: (data?.value?.shape_type === "rectangle")? shapeProps.x + shapeProps.width: (data?.value?.shape_type === "Circle") ? shapeProps.x + shapeProps.width/2 : 0,
		y: (data?.value?.shape_type === "rectangle")? shapeProps.y: (data?.value?.shape_type === "Circle") ? shapeProps.y - shapeProps.width/2 : 0,
		fill: '#000000',
	}
	const deleteIconShape = {
		visible:isSelected,
		image:deleteIcon,
		width:10,
		height:10,
		x: (data?.value?.shape_type === "rectangle")? shapeProps.x + shapeProps.width -5: (data?.value?.shape_type === "Circle") ? (shapeProps.x + shapeProps.width/2)-5 : 0,
		y: (data?.value?.shape_type === "rectangle")? shapeProps.y -5 : (data?.value?.shape_type === "Circle") ? (shapeProps.y - shapeProps.width/2) - 5 : 0,
	}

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

		} else if(type === "Circle") {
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

	const getLinePoint = (line) => {	
		return Enumerable.from(line).select(
			(value,index)=>(index%2 === 0)? (origin.x + value*scale): (origin.y + value*scale)	
		).toArray()
	}

	console.log("shapeElProps------>",shapeElProps);

	return (
		<>
		{
			(data?.value?.shape_type === "rectangle") ? (<Rect {...shapeProps} {...shapeElProps}/>) :
			(data?.value?.shape_type === "Circle") ? (<Circle {...shapeProps} {...shapeElProps}/>) : 
			(data?.value?.shape_type === "Line") ? (
				<Group>
				{
					data?.value?.shape_value?.lines.map(
						(line,i) => (
							<Line 
								id={shapeProps.id}
								key={i} 
								points={getLinePoint(line)} 
								stroke={DR_CHECKUP_COLORS[kind]}
								strokeWidth={3}
								{...shapeElProps}
							/>
						)
					)			
				}
				</Group>
			) : null
	    }
		{
			showDeleteButton && (
				<>
				<Circle {...deleteCircleShape}/>
				<Image {...deleteIconShape} />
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
	const {kind, data, origin, id, scale, isSelected, isEdit, onSelect, onChange} = props;
	const shapeRef = React.useRef();
	const trRef = React.useRef();
	const [showDeleteButton, setShowDeleteButton] = React.useState(false);

	console.log("data------>",data, origin, scale);
	
	const shapeProps = React.useMemo( 
		() => {
			if (data && data?.value?.shape_type === "rectangle") {
				console.log("2shapeProps------>",data);
				return {
					id: id,
					x: origin.x + (data?.value?.shape_value?.x*scale), 
					y: origin.y + (data?.value?.shape_value?.y*scale), 
					//width:(data?.value?.shape_value.width-data?.value?.shape_value.x)*scale, 
					//height:(data?.value?.shape_value.height-data?.value?.shape_value.y)*scale, 
					width:(data?.value?.shape_value.width)*scale, 
					height:(data?.value?.shape_value.height)*scale, 
					stroke: DR_CHECKUP_COLORS[kind]
				};
			} else if (data && data?.value?.shape_type === "Circle") {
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
			}
		}, [data, origin, scale]);
	
		console.log("1shapeProps------>",shapeProps);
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
	//CIRCLE attr
	const circleShape = React.useCallback(
		(node, scaleX, scaleY) => {
			return {
				x: Math.round( (node.x() - origin.x) / scale),
				y: Math.round( (node.y() - origin.y) / scale),
				//radius: Math.round((node.radius() * scaleX) / scale),
				//width:(data?.value?.shape_value.width)*scale, 
				//height:(data?.value?.shape_value.height)*scale, 
				width: Math.round((node.width() * scaleX) / scale),
				height: Math.round((node.height() * scaleY) / scale)
			}
	},[origin,scale]);
	

	const changeShape = (e) => {
		setShowDeleteButton(true);
		
		const node = shapeRef.current; //or e.target
		const scaleX = node.scaleX();
		const scaleY = node.scaleY();
		node.scaleX(1);
		node.scaleY(1);

		if (data && data?.value?.shape_type === "rectangle") {
			onChange( rectShape(node,scaleX,scaleY) );	
		} else if(data && data?.value?.shape_type === "Circle") {
			onChange( circleShape(node,scaleX,scaleY) );	
		} else {
			onChange( {...shapeProps});
		}
	}
	//------------------------------------------------------------------

	
	//선택 shape에 대한 Transformer 설정 
	React.useEffect(() => {
		if (isSelected) {
			trRef.current.nodes([shapeRef.current]);
			trRef.current.getLayer().batchDraw();
		}
	}, [isSelected]);



	return (
		<ShapeEl 
			{...props} shapeRef={shapeRef} trRef={trRef}
			showDeleteButton={showDeleteButton} setShowDeleteButton={setShowDeleteButton} 
			shapeProps={shapeProps} changeShape={changeShape} 
			//data={data} shapeRef={shapeRef} trRef={trRef} kind={kind} shapeProps={shapeProps} 
			//showDeleteButton={showDeleteButton} setShowDeleteButton={setShowDeleteButton} isSelected={isSelected} isEdit={isEdit} onSelect={onSelect} 
		/>
	);



});