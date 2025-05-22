/**
 * ImageDrawPanel
 *-------------------------------------------------------------------------------------------
 * 이미지 드로우 판넬
 *-------------------------------------------------------------------------------------------
 */
 import React, { forwardRef } from 'react';
 import useImage from 'use-image';
 import { ImageDraw } from './ImageDraw';
 import { usePanelSizeChageStore, useCheckup3SelectDataStore } from 'components/report3/useCheckup3Stores'



/* 드로우 뷰어 */
 export const ImageBasicPanel = React.memo(
	(props) => {
	const {
		selectImage, 
		editMode, imageSizeHeightBase, drawDataMode,
		pageType,
		imageWarnings
	} = props;

	//const [loading, setLoading] = React.useState(false);
	//const [backImage, setBackImage] = React.useState(null);
	const [drawSize, setDrawSize] = React.useState({width:0,height:0});
	const drawRef = React.useRef(null);
	const [backImage] = useImage(selectImage?.file_url);
	const {bChangeSizeToggle} = usePanelSizeChageStore();  //이미지에 사이즈에 영향을 주는 모든 크기 변경 토글

	// 현재 이미지에 경고가 있는지 확인
	const hasWarning = imageWarnings && selectImage && imageWarnings[selectImage.filename];

	//드로우 영역 크기 변경
	React.useEffect(() => {
		if(backImage) {
			setDrawSize({width:drawRef?.current?.offsetWidth??0, height:drawRef?.current?.offsetHeight??0});
		}
	},[bChangeSizeToggle, backImage]);

	//이미지 영역 크기 계산
	const { origin, backImageScale } = React.useMemo(() => {
		if (backImage) {		
			let h = 0;
			let s = 1;
			let w = 0;

			//console.log("drawSize",drawSize);

			if(drawSize.height < drawSize.width) {
			//if(imageSizeHeightBase) {
				//console.log("높이 기준");
				/* 높이 기준 */
				h = Math.min(drawSize?.height, backImage?.height);
				s = Math.round((drawSize?.height / backImage?.height)*1000 )/1000;
				w = Math.round(h * (backImage?.width / backImage?.height));
			} else {
				/* 넓이 기준 */
				//console.log("넓이 기준");
				w = Math.min(drawSize?.width, backImage?.width);
				s = Math.round((drawSize?.width / backImage?.width)*1000 )/1000;
				h = Math.round(w * (backImage?.height / backImage?.width));
			}

			// 이미지를 중앙이 아닌 상단에 위치하도록 수정
			const x = Math.round((drawSize?.width-w)/2);
			const y = 0; // 이미지가 상단에 위치하도록 수정

			return { origin:{x:x,y:y}, backImageScale: {width: w, height: h, scale: s }};
		} else {
			return { origin:{x:0,y:0}, backImageScale: {width: 0, height: 0, scale: 1 }};
		}
	}, [backImage, drawSize]);


	return (
		<div style={{width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "flex-start"}}>
			{/*이미지 영역 (stage)*/}
			<div 
				ref={drawRef} 
				className={hasWarning ? 'image-warning' : ''} 
				data-warning={hasWarning || ''}
				style={{
					width: "100%",
					height: "100%", 
					background: "#d0d0d0",
					borderRadius: "10px",
					overflow: "hidden",
					position: "relative"
				}}
			>
			{ backImage && (
				<ImageDraw 
					drawDataMode={drawDataMode}
					selectImage={selectImage} 
					drawSize={drawSize} backImage={backImage} editMode={editMode} origin={origin} backImageScale={backImageScale} 
					pageType={pageType}
				/>
				)	
			}
			</div>
		</div>
	)
},
// memo 비교 함수: selectImage가 변경될 때만 리렌더링
(prevProps, nextProps) => {
	// imageWarnings도 비교에 포함시킴
	if (prevProps.imageWarnings !== nextProps.imageWarnings) {
		return false;
	}
	
	return prevProps.selectImage?.file_url === nextProps.selectImage?.file_url &&
				 prevProps.editMode === nextProps.editMode &&
				 prevProps.drawDataMode === nextProps.drawDataMode;
});