/**
 * CheckupDrawBoard
 *-------------------------------------------------------------------------------------------
 * 검진 보드 ( 이미지 | Draw 보드 | checkup )
 * 
 * DtImageListPanel props )
 * orientation: "vertical","horizontal"
 * overflow: "unset","auto"
 * align:horizontal('start' | 'center' | 'end' | 'stretch')
 * align:vertical('top' | 'middle' | 'bottom' | 'stretch)
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { Splitter } from "@progress/kendo-react-layout";
import { ImageListPanel } from 'components/draw/ImageListPanel';
import { ImageDrawPanel } from 'components/draw/ImageDrawPanel';



export const CheckupDrawBoard = (props) => {
	const {panes,panelOrientation,images, data, editMode, boardWidth, boardHeight, onChangeCheckkupData} = props;
	const [splitterPanes, setSplitterPanes] = React.useState(panes);
	const [isListShow, setisListShow] = React.useState(true);
	//const [selectImage, setSelectImage] = React.useState({name:"maxilla",url:images?.maxilla});
	//const [selectData, setSelectData] = React.useState(data[selectImage?.name]);
	const [selectImage, setSelectImage] = React.useState(null);
	const [selectData, setSelectData] = React.useState(null);




	//이미지 선택 변경
	const changeSelectImage = React.useCallback(
		(key,value) => {
			setSelectImage({name:key,url:value});
			setSelectData(data[key]);
	},[setSelectImage,data]);

	//스플리터 변경
	const onSplitterChange = (event) => {
		setSplitterPanes(event.newState);
		setisListShow(!event.newState[0]?.collapsed)
	};

	//선택 ai 데이터
	React.useEffect(() => {	
		console.log("selectData",selectData);
	},[selectData]);

	const changeData = (newData) => {
		console.log("newData",newData);
		setSelectData(newData);
	  onChangeCheckkupData({...data, [selectImage?.name]:newData });
	}


	return (
		<>
			<Splitter
				style={{ width: boardWidth? boardWidth: "100%", height: boardHeight ? boardHeight : "100%"}}
				panes={splitterPanes}
				onChange={onSplitterChange}
				orientation={panelOrientation}
			>

				{/* 이미지 리스트 */}
				<ImageListPanel 
					images={images} 
					data={data} 
					badgeTitle={"AI"} 
					orientation={panelOrientation === "horizontal" ? "vertical" : "horizontal"} 
					overflow={"auto"} hAlign={'start'} vAlign={"top"} 
					layoutWidth={"100%"} layoutHeight={"100%"} 
					imageWidth={"auto"} imageHeight={"100px"} 
					onChangeSelectImage={changeSelectImage}
				/>

				{/* 선택 이미지 */}
				<ImageDrawPanel 
					data={selectData} 
					selectImage={selectImage} 
					isAionly={true} 
					editMode={editMode} 
					onChangeData={changeData}
				/>

			</Splitter>
		
		</>
	)
}