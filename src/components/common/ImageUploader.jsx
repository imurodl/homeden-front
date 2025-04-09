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
		console.log("image",image);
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
			console.log("fileId",fileId);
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


	const handleClick = () => {
		if (inputRef?.current) {
			inputRef.current.click();
		}
	};

	return (
		<div className={'k-form-field-wrap m-1'} style={{ width: `${width}`}}>
			{props.children}
			{/* 이미지 미리보기 input */}
			<img
				className='img-selecor'
				height={height}
				width={width}
				src={image?.file_url}
				alt="image_file"
				onClick={handleClick}
			/>
			{/* 파일 input */}
			<input ref={inputRef} type="file" accept="image/*" onChange={changeImage} style={{ display: "none" }}/>
		</div>
	  );

}