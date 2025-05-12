/**
 * ImageDrawPanel
 *-------------------------------------------------------------------------------------------
 * 이미지 드로우 판넬
 *-------------------------------------------------------------------------------------------
 */
 import React, { forwardRef } from 'react';
 import { Splitter, Card, CardTitle, CardActions, CardBody, CardHeader, GridLayout, GridLayoutItem} from "@progress/kendo-react-layout";
 import useImage from 'use-image';
 import { InfoDraw } from './InfoDraw';
 import { ImageDraw } from './ImageDraw';


 const emptyIcon = "up.png";
 const panes = [
	{ },
	{ size: '230px', collapsible: true, resizable: false}
 ];
 
 const backimageSetFromHeight = true; //true:높이기준, false:넓이기준


//드로우 뷰어
 export const ImageDrawPanel = React.memo(
	(props) => {
	const {data, selectImage, editMode, isAionly, onChangeData} = props;
	const [horizontalPanes, setHorizontalPanes] = React.useState(panes);
	const [drawSize, setDrawSize] = React.useState({width:0,height:0});
	const drawRef = React.useRef(null);
	//const [backImage] = useImage(selectImage?.url? selectImage.url: `${process.env.PUBLIC_URL}/front_resource/${emptyIcon}`);
	const [backImage] = useImage(selectImage?.url? selectImage.url: ``);
	const [selectData, setSelectData] = React.useState(null);

	
	//초기작업
	React.useEffect(() => {
		setSelectData(data);
	},[data]);	

	//드로우 영역 크기 변경
	React.useEffect(() => {
		setDrawSize({width:drawRef?.current?.offsetWidth??0, height:drawRef?.current?.offsetHeight??0});
	},[selectImage,selectData]);

	//이미지 영역 크기 계산
	const { origin, backImageScale } = React.useMemo(() => {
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

			return { origin:{x:x,y:y}, backImageScale: {width: w, height: h, scale: s }};
		} else {
			return { origin:{x:0,y:0}, backImageScale: {width: 0, height: 0, scale: 1 }};
		}
	}, [backImage, drawSize]);

	const changeData = (newData) => {
		setSelectData({...newData}); //로컬 변경
		onChangeData({...newData}); //외부 변경
	}


	return (
		<div className='DtImageDrawPanel' style={{width: "100%",height: "100%",}}>
			<Splitter
				style={{ width: "100%", height: "100%"}}
				panes={horizontalPanes}
				onChange={()=>{}}
			>
				{/*이미지 영역 (stage)*/}
				<div ref={drawRef} style={{width: "100%",height: "100%", background: "black" }}  >
				{backImage && (
					<ImageDraw selectData={selectData} selectImage={selectImage} drawSize={drawSize} backImage={backImage} editMode={editMode} origin={origin} backImageScale={backImageScale} onChangeData={changeData}/>
					)	
				}
				</div>

				{/*입력 영역 */}
				{selectData && Object.keys(selectData).length > 1 && (
					<InfoDraw selectData={selectData} selectImage={selectImage} editMode={editMode} isAionly={isAionly} width={200} onChangeData={changeData}/>
				)}
				

			</Splitter>
		</div>

	)
});