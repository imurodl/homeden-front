/**
 * ImageUploader
 *-------------------------------------------------------------------------------------------
 * S3이미지 업로드 컴포넌트
 * 
 *-------------------------------------------------------------------------------------------
 */

import * as React from 'react';
import { useQueryClient } from '@tanstack/react-query';

import Tesseract from 'tesseract.js';
import { usePost, useS3Put, useGet, useDrStore } from 'libs';

export const ImageUploader = (props) => {
	const {fileGroup, width, changeFileId} = props;

	const [imageFileId, setImageFileId] = React.useState(0);

	const inputRef = React.useRef(null);
	const [image, setImage] = React.useState({
		file: null,
		file_name: '',
		image_file: `${process.env.PUBLIC_URL}/front_resource/test2.png`,
		file_obj: null,
	});

	React.useEffect(() => {
		if(imageFileId>0) {
			console.log("zz",imageFileId);
			changeFileId(imageFileId, fileGroup);
		}

	}, [imageFileId]);


	//const queryClient = useQueryClient();

	/* S3 이미지 업로드 URL 얻기 */
	const { mutate: getS3imageUploadUrl } = usePost(
		  [`getS3imageUploadUrl`],0,
		  //성공
		  (data) => {
			if(data.code === "0000") {
				console.log("getS3imageUploadUrl 성공",data);
				
				setImageFileId(data.data.id);
				putS3image({url:data.data.signedUrl,body:image.file});				
			}
		  },(error) => {console.log("실패",error)}
	);

	/* S3에 이미지 업로드 */
	const { mutate: putS3image } = useS3Put(
		[`putS3image`],0,
		//성공
		(data) => {
		  console.log("putS3image 성공");
		},(error) => {console.log("실패",error)}
	);


	React.useEffect(() => {
		console.log(image);
		//이미지 변경되면 API를 통해 S3에 id/key 요청하고 s3에 저장
		
		if(image.file) {
			getS3imageUploadUrl({url:`/v1/common/file/signed-upload-url`,body:{file_name:image.file_name, prefix:`${fileGroup}`}});
		}
	
		/*
		Tesseract.recognize(
		image.image_file, 
		'eng+kor', 
		{logger: m => {
			//console.log({status: m.status, progress: Math.floor(m.progress.toFixed(2) * 100)})
			//console.log(m);
		}}
		).catch (err => {
		console.error(err);
	// }).then(({ data: { text } }) => { 
		}).then(({ data }) => { 
		console.log(data); 
		})*/
	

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
				file: file,
				file_name: file.name,
				image_file: fileReader.result,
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
				src={image.image_file}
				alt="image_file"
				style={{ width: "inherit", height: "auto", border: `1px solid var(--kendo-color-border)`}}
				onClick={handleClick}
			/>
			{/* 파일 input */}
			<input ref={inputRef} type="file" accept="image/*" onChange={changeImage} style={{ display: "none" }}/>
		</div>
	  );

}