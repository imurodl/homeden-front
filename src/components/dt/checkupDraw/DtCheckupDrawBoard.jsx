/**
 * DtCheckupDrawBoard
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
import { useLoginInfoStore,checkupStepMachine,isExistItemArray } from 'libs';
import { ListView, ListViewHeader, ListViewFooter, ListViewItemProps } from "@progress/kendo-react-listview";
import { Splitter } from "@progress/kendo-react-layout";
import { Hint } from '@progress/kendo-react-labels';
import { RadioButton, Checkbox, TextArea, TextBox, NumericTextBox } from '@progress/kendo-react-inputs';
import { DtImageListPanel } from './DtImageListPanel';
import { DtImageDrawPanel } from './DtImageDrawPanel';


const panes = [
	{ size: "200px", collapsible: true,resizable: false},
	{}
];


//문진표 뷰어
export const DtCheckupDrawBoard = (props) => {
	const {images, data, editMode, onChangeCheckkupData} = props;
	const [horizontalPanes, setHorizontalPanes] = React.useState(panes);
	const [isLeftShow, setIsLeftShow] = React.useState(true);
	const [selectImage, setSelectImage] = React.useState({name:"maxilla",url:images?.maxilla});

	//초기작업
	React.useEffect(() => {
		
	},[]);

	const onSplitterChange = (event) => {
		console.log(event.newState);
		setHorizontalPanes(event.newState);

		setIsLeftShow(!event.newState[0]?.collapsed)
	};
	const changeSelectImage = React.useCallback(
		(key,value) => {
			setSelectImage({name:key,url:value});
	},[setSelectImage]);

	const changeData = (newData) => {
		console.log("newData",newData);

		onChangeCheckkupData({...data, [selectImage?.name]:newData });
	}


	return (
		<>
			<Splitter
				style={{ width: "100%", height: "100%"}}
				panes={horizontalPanes}
				onChange={onSplitterChange}
			>
			{/* 왼쪽 이미지 리스트 */}
			<DtImageListPanel images={images} data={data} badgeTitle={"AI"} orientation={"vertical"} overflow={"auto"} hAlign={'start'} vAlign={"top"} onChangeSelectImage={changeSelectImage}/>

			{/* 오른쪽 상세 */}
			<DtImageDrawPanel images={images} data={data[selectImage?.name]} isLeftShow={isLeftShow} selectImage={selectImage} editMode={editMode} onChangeData={changeData}/>

			</Splitter>
		
		</>
	)
}