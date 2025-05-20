/**
 * ImageUploader
 *-------------------------------------------------------------------------------------------
 * S3이미지 업로드 컴포넌트
 * 
 *-------------------------------------------------------------------------------------------
 */

import * as React from 'react';
import Tesseract from 'tesseract.js';
import { getImageType,updateImage,resizeFile } from 'libs';


export const ImageUploader = (props) => {
	const {
		data, 
		width, 
		height, 
		prefix, 
		onChangeFileId,
		isResize,
    resizeWidth,
    resizeHeight,
    resizeRotation,
    resizeImageType,
    resizeImageQuality,
    resizeOutputType
	} = props;
	const inputRef = React.useRef(null);
	const [image, setImage] = React.useState(data);


	/* 에러 메시지 출력 */
	const setError = (message) => {
		alert(message);
		return;	
	}


	React.useEffect(() => {
		//이미지 변경되면 API를 통해 S3에 id/key 요청하고 s3에 저장
		const fn = async () => {
			await onUploadImage(image);
		};
		fn();
	}, [image]);


	const onUploadImage = async (image) => {
		//로컬에서 파일 변경한 경우만 업로드
		if(getImageType(image?.file_url) === "base64url") {
			const fileId = await updateImage(image?.file_url, image?.filename, prefix??"common", setError);//변경
			//console.log("fileId",fileId);
			onChangeFileId(fileId);
		} 
	}

	/* 로컬 파일 */
	const changeImage = React.useCallback(
		async (e) => {
		e.preventDefault();
		const file = e.target.files?.[0];
		if (!file) {
			alert("파일이 없습니다.");
			return;
		}

		//이미지 리사이즈
		if(isResize??false) {
			const resizedFile = await resizeFile(file, resizeWidth, resizeHeight, resizeImageType, resizeImageQuality, resizeRotation, resizeOutputType);
			setImage({
				file: file,
				filename: file.name,
				file_url: resizedFile,
				size: file.size
			});

		} else {
			/* 로컬 이미지 파일 */
			const fileReader = new FileReader();
			fileReader.readAsDataURL(file);
			fileReader.onload = () => {        
				setImage({
					file: file,
					filename: file.name,
					file_url: fileReader.result,
					size: file.size
				});
			};
		}

	},[setImage]);


	const handleClick = (e) => {
		// 이벤트 전파 중지 (다른 클릭 이벤트와 충돌 방지)
		if (e) {
			e.stopPropagation();
		}
		// 파일 선택 다이얼로그 열기
		if (inputRef?.current) {
			inputRef.current.click();
		}
	};

	return (
		<div className={'k-form-field-wrap'} style={{ width: `${width}`}}>
			{props.children}
			{/* 이미지 미리보기 input */}
			<div className="image-uploader-container" 
				style={{ 
					position: 'relative', 
					width: width, 
					height: height,
					minWidth: '100px',
					minHeight: '100px',
					border: image?.file_url?.includes('emptyImage2.png') ? '2px dashed #3498db' : '1px solid #eee',
					borderRadius: '12px',
					overflow: 'hidden',
					backgroundColor: image?.file_url?.includes('emptyImage2.png') ? '#ffffff' : 'transparent',
					cursor: 'pointer'
				}}
				onClick={handleClick}
			>
				{/* 이미지가 기본 이미지가 아닌 경우에만 실제 이미지 표시 */}
				{!image?.file_url?.includes('emptyImage2.png') && (
					<img
						className='img-selector'
						height={height}
						width={width}
						src={image?.file_url}
						alt="이미지 추가"
						onClick={handleClick}
						style={{ 
							objectFit: 'cover', 
							cursor: 'pointer',
							display: 'block',
							width: '100%',
							height: '100%',
							borderRadius: '12px'
						}}
					/>
				)}
				{/* 빈 영역 클릭 가능하게 만들기 */}
				{image?.file_url?.includes('emptyImage2.png') && (
					<div 
						onClick={handleClick}
						style={{
							position: 'absolute',
							top: 0,
							left: 0,
							width: '100%',
							height: '100%',
							cursor: 'pointer',
							zIndex: 3
						}}
					></div>
				)}
				<div className="upload-icon" style={{ 
					position: 'absolute',
					top: '50%',
					// 이미지가 비어있거나 기본 이미지인 경우 중앙에, 그렇지 않으면 우측에 배치
					left: image?.file_url?.includes('emptyImage2.png') ? '50%' : 'auto',
					right: image?.file_url?.includes('emptyImage2.png') ? 'auto' : '10px',
					transform: image?.file_url?.includes('emptyImage2.png') ? 'translate(-50%, -50%)' : 'translateY(-50%)',
					backgroundColor: image?.file_url?.includes('emptyImage2.png') ? '#3498db' : 'rgba(255, 255, 255, 0.9)',
					borderRadius: '50%',
					width: image?.file_url?.includes('emptyImage2.png') ? '48px' : '28px',
					height: image?.file_url?.includes('emptyImage2.png') ? '48px' : '28px',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
					border: image?.file_url?.includes('emptyImage2.png') ? '2px solid #2980b9' : '1px solid #ddd',
					zIndex: 4,
					pointerEvents: 'none'
				}}>
					<svg width={image?.file_url?.includes('emptyImage2.png') ? "24" : "16"} height={image?.file_url?.includes('emptyImage2.png') ? "24" : "16"} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
						<path d="M12 5V19M5 12H19" stroke={image?.file_url?.includes('emptyImage2.png') ? "#ffffff" : "#333"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
					</svg>
				</div>
			</div>
			{/* 파일 input */}
			<input ref={inputRef} type="file" accept="image/*" onChange={changeImage} style={{ display: "none" }}/>
			
			<style>{`
				.image-uploader-container {
					transition: all 0.2s ease;
				}
				
				.image-uploader-container:hover {
					border-color: #3498db !important;
					box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.2);
				}
				
				.image-uploader-container:hover .upload-icon {
					background-color: #2980b9 !important;
					box-shadow: 0 2px 6px rgba(0,0,0,0.2);
				}
				
				/* 중앙에 있는 아이콘만 확대 효과 적용 */
				.image-uploader-container:hover .upload-icon[style*="translate(-50%, -50%)"] {
					transform: translate(-50%, -50%) scale(1.1) !important;
					box-shadow: 0 3px 8px rgba(0,0,0,0.3) !important;
				}
				
				/* 우측에 있는 아이콘에는 다른 효과 적용 */
				.image-uploader-container:hover .upload-icon:not([style*="translate(-50%, -50%)"]) {
					transform: translateY(-50%) scale(1.1) !important;
				}
				
				.upload-icon {
					transition: all 0.2s ease;
				}
			`}</style>
		</div>
	  );

}