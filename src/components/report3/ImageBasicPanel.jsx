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
		imageWarnings,
		placeholderImage,
		selectData: propsSelectData,
		onDataChange,
		hideDrawingTools
	} = props;

	//const [loading, setLoading] = React.useState(false);
	//const [backImage, setBackImage] = React.useState(null);
	const [drawSize, setDrawSize] = React.useState({width:0,height:0});
	const drawRef = React.useRef(null);
	const [backImage] = useImage(selectImage?.file_url);
	const [placeholderImg] = useImage(placeholderImage || '/front_resource/images/chair.png');
	const {bChangeSizeToggle} = usePanelSizeChageStore();  //이미지에 사이즈에 영향을 주는 모든 크기 변경 토글

	// 현재 이미지에 경고가 있는지 확인
	const hasWarning = imageWarnings && selectImage && imageWarnings[selectImage.filename];

	//드로우 영역 크기 변경
	React.useEffect(() => {
		if(backImage || placeholderImg) {
			setDrawSize({width:drawRef?.current?.offsetWidth??0, height:drawRef?.current?.offsetHeight??0});
		}
	},[bChangeSizeToggle, backImage, placeholderImg]);

	//이미지 영역 크기 계산
	const { origin, backImageScale } = React.useMemo(() => {
		if (backImage) {		
			let h = 0;
			let s = 1;
			let w = 0;

			// 이미지 비율과 컨테이너 비율 계산
			const imageRatio = backImage.width / backImage.height; // 구강 이미지는 보통 4:3 비율
			const containerRatio = drawSize.width / drawSize.height;
			
			// 컨테이너 비율이 이미지 비율보다 작으면 (컨테이너가 더 세로로 길면) 가로 기준으로 맞춤
			if (containerRatio < imageRatio) {
				// 가로 기준 (화면 너비에 맞추고 세로 비율 유지)
				w = Math.min(drawSize.width, backImage.width);
				s = Math.round((drawSize.width / backImage.width) * 1000) / 1000;
				h = Math.round(w / imageRatio);
			} else {
				// 세로 기준 (화면 높이에 맞추고 가로 비율 유지)
				h = Math.min(drawSize.height, backImage.height);
				s = Math.round((drawSize.height / backImage.height) * 1000) / 1000;
				w = Math.round(h * imageRatio);
			}

			// 이미지가 수직 및 수평으로 중앙에 위치하도록 수정
			const x = Math.round((drawSize.width - w) / 2);
			const y = Math.round((drawSize.height - h) / 2);

			return { origin:{x:x,y:y}, backImageScale: {width: w, height: h, scale: s }};
		} else if (placeholderImg) {
			let h = 0;
			let s = 1;
			let w = 0;

			// 이미지 비율과 컨테이너 비율 계산
			const imageRatio = placeholderImg.width / placeholderImg.height;
			const containerRatio = drawSize.width / drawSize.height;
			
			if (containerRatio < imageRatio) {
				w = Math.min(drawSize.width, placeholderImg.width);
				s = Math.round((drawSize.width / placeholderImg.width) * 1000) / 1000;
				h = Math.round(w / imageRatio);
			} else {
				h = Math.min(drawSize.height, placeholderImg.height);
				s = Math.round((drawSize.height / placeholderImg.height) * 1000) / 1000;
				w = Math.round(h * imageRatio);
			}

			const x = Math.round((drawSize.width - w) / 2);
			const y = Math.round((drawSize.height - h) / 2);

			return { origin:{x:x,y:y}, backImageScale: {width: w, height: h, scale: s }};
		} else {
			return { origin:{x:0,y:0}, backImageScale: {width: 0, height: 0, scale: 1 }};
		}
	}, [backImage, placeholderImg, drawSize]);


	return (
		<div style={{width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center"}}>
			{/*이미지 영역 (stage)*/}
			<div 
				ref={drawRef} 
				className={hasWarning ? 'image-warning' : ''} 
				data-warning={hasWarning || ''}
				style={{
					width: "100%",
					height: "100%", 
					background: "#f0f0f0",
					borderRadius: "10px",
					overflow: "hidden",
					position: "relative",
					display: "flex",
					alignItems: "center",
					justifyContent: "center"
				}}
			>
			{ backImage ? (
				<ImageDraw 
					boardId={props.boardId}
					drawDataMode={drawDataMode}
					selectImage={selectImage} 
					drawSize={drawSize} backImage={backImage} editMode={editMode} origin={origin} backImageScale={backImageScale} 
					pageType={pageType}
					selectData={propsSelectData}
					onDataChange={onDataChange}
					hideDrawingTools={hideDrawingTools}
				/>
			) : placeholderImg && (
				<div style={{ position: 'relative', width: backImageScale.width, height: backImageScale.height }}>
					<img 
						src={placeholderImg.src} 
						alt="예시 이미지" 
						style={{ 
							width: '100%', 
							height: '100%', 
							opacity: 0.3,
							objectFit: 'contain',
							filter: 'grayscale(80%)'
						}} 
					/>
					<div style={{
						position: 'absolute',
						top: '50%',
						left: '50%',
						transform: 'translate(-50%, -50%)',
						fontSize: '16px',
						fontWeight: 'bold',
						color: '#555',
						textAlign: 'center',
						padding: '10px',
						background: 'rgba(255,255,255,0.6)',
						borderRadius: '5px'
					}}>
						이미지를 추가해주세요
					</div>
				</div>
			)}
			</div>
		</div>
	)
},
// memo 비교 함수: selectImage, selectData가 변경될 때 리렌더링
(prevProps, nextProps) => {
	// imageWarnings과 placeholderImage도 비교에 포함
	if (prevProps.imageWarnings !== nextProps.imageWarnings || 
		  prevProps.placeholderImage !== nextProps.placeholderImage) {
		return false;
	}
	
	// selectData 비교 추가
	if (prevProps.selectData !== nextProps.selectData) {
		return false;
	}
	
	return prevProps.selectImage?.file_url === nextProps.selectImage?.file_url &&
				 prevProps.editMode === nextProps.editMode &&
				 prevProps.drawDataMode === nextProps.drawDataMode;
});