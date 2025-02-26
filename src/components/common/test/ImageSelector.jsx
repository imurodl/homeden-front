/**
 * ImageSelector
 *-------------------------------------------------------------------------------------------
 * S3이미지 업로드 컴포넌트
 * 
 *-------------------------------------------------------------------------------------------
 */

import * as React from 'react';
import { useQueryClient } from '@tanstack/react-query';

import Tesseract from 'tesseract.js';
import { usePost, useS3Put, useGet, useDrStore } from 'libs';

export const ImageSelector = (props) => {
	const {imageGroup, value, width, onChangeSelectImage} = props;


	const inputRef = React.useRef(null);
	const [image, setImage] = React.useState({
		file_name: value?.file_name??"",
		image_file_url: value?.image_file_url??`${process.env.PUBLIC_URL}/front_resource/test2.png`,
		file_obj: value?.file_obj??null,
	});

	React.useEffect(() => {
		if(image.file_obj) {
			console.log("이미지 변경", image);

			
			onChangeSelectImage(image,imageGroup);
		}
	}, [image]);



	/* 로컬 파일 */
	const changeImage = React.useCallback(
		(e) => {
		e.preventDefault();
		const file = e.target.files?.[0];
		if (!file) {
			alert("파일이 없습니다.");
			return;
		}

		/* 로컬 이미지 파일 */
		const fileReader = new FileReader();
		fileReader.readAsDataURL(file);
		fileReader.onload = () => {        
			setImage({
				file_name: file.name,
				image_file_url: fileReader.result,
				file_obj: file,
			});
		};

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
				src={image.image_file_url}
				alt="image_file"
				style={{ width: "inherit", height: "auto", border: `1px solid var(--kendo-color-border)`}}
				onClick={handleClick}
			/>
			{/* 파일 input */}
			<input ref={inputRef} type="file" accept="image/*" onChange={changeImage} style={{ display: "none" }}/>
		</div>
	  );
}