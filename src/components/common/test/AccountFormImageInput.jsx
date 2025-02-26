//import * as React from 'react';
import React, { forwardRef } from "react";
import { FieldWrapper } from '@progress/kendo-react-form';
import { Input, MaskedTextBox, NumericTextBox, Checkbox, ColorPicker, Switch, RadioGroup, Slider, SliderLabel, RangeSlider, TextArea, Rating } from '@progress/kendo-react-inputs';
import { DatePicker, TimePicker, DateTimePicker, DateRangePicker, DateInput } from '@progress/kendo-react-dateinputs';
import { Label, Error, Hint, FloatingLabel } from '@progress/kendo-react-labels';


export const AccountFormImageInput = (fieldRenderProps) => {
	const {
	  validationMessage,
	  touched,
	  label,
	  id,
	  valid,
	  disabled,
	  hint,
	  type,
	  optional,
	  value,
	  ...others
	} = fieldRenderProps;
  
	const [newValue, setNewValue] = React.useState(value);
  
  
	const handleChange = (event) => {
	  console.log(event);
	  others.onChange({value:event})		
	}  
	const newProps = {...others, onChange: handleChange};
  
  
	const inputRef = React.useRef(null);
	
	const [image, setImage] = React.useState({
	  image_file: `${process.env.PUBLIC_URL}/front_resource/test2.png`,
	  file_obj: null,
	});
	React.useEffect(() => {
	  console.log(newValue);
	  handleChange(newValue);
	}, [newValue]);
  
  
	React.useEffect(() => {
	  console.log(image);
	  //이미지 변경되면 API를 통해 S3에 id/key 요청하고 s3에 저장
  
  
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
		  setNewValue(file.name);
		  console.log(file);
  
		  /* 로컬 이미지 파일 */
		  const fileReader = new FileReader();
		  fileReader.readAsDataURL(file);
		  //fileReader.readAsArrayBuffer(file);
		  fileReader.onload = () => {        
			console.log(fileReader.result);
			setImage({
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
  
	const showValidationMessage = touched && validationMessage;
	const showHint = !showValidationMessage && hint;
	const hintId = showHint ? `${id}_hint` : '';
	const errorId = showValidationMessage ? `${id}_error` : '';
	return <FieldWrapper>
			<div className={'k-form-field-wrap m-1'}>
				<FloatingLabel  editorId={id} editorValid={valid} editorDisabled={disabled} optional={optional} className="k-form-label">
					{label}
				</FloatingLabel >
					{/* 이미지 미리보기 input */}
					<img
					src={image.image_file}
					alt="image_file"
					style={{ width: "100%", height: "auto", border: `1px solid var(--kendo-color-border)`}}
					onClick={handleClick}
					/>
					{/* 파일 input */}
					<input ref={inputRef} type="file" accept="image/*" onChange={changeImage} style={{ display: "none" }}/>

					{/* 파일 DB Id 저장 input */}
					<Input value={newValue} valid={valid} type={type} id={id} disabled={disabled} ariaDescribedBy={`${hintId} ${errorId}`} {...newProps} />
					{showHint && <Hint id={hintId}>{hint}</Hint>}
					{showValidationMessage && <Error id={errorId}>{validationMessage}</Error>}		
			</div>
		</FieldWrapper>;
  };