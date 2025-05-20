/**
 * common 
 *-------------------------------------------------------------------------------------------
 * common function
 *-------------------------------------------------------------------------------------------
 */
import * as React from 'react';
import Resizer from "react-image-file-resizer";
import { useLocalization } from '@progress/kendo-react-intl';
import { Loader  } from "@progress/kendo-react-indicators";
import ReactDOM from "react-dom";
import { parseDate, formatDate} from '@progress/kendo-intl';
import { DateInput } from "@progress/kendo-react-dateinputs";
import { addDays } from "@progress/kendo-date-math";
import { Buffer } from 'buffer';
import { DrawerItem } from '@progress/kendo-react-layout';
import { SvgIcon } from '@progress/kendo-react-common';
import { Button } from '@progress/kendo-react-buttons';
import { fileImageIcon, infoSolidIcon, starIcon, starOutlineIcon } from '@progress/kendo-svg-icons';
import { Window } from '@progress/kendo-react-dialogs';
import { useInView } from "react-intersection-observer";



import { statusDef, memberTypeDef, hospitalTypeDef, emptyImage  } from 'data/defineDatas'
import axios from "axios";
import { 
	apiPost,
	apiPut,
	s3AapiPut
} from 'libs/apis/api'


export const isDebug = () => {
	return window.localStorage.getItem("isDebug") != null
	? JSON.parse(window.localStorage.getItem("isDebug"))
	: false;	
}

const debug = isDebug();

//sleep
export const UseSleep = delay => new Promise(resolve => setTimeout(resolve,delay));


// 전체화면 로딩
export const FullLoading = (props) => {
	return (
		<div className="loader-wrapper">
		<Loader size="large" type={"converging-spinner"} />
		</div>
	)
}

export const Loading = () => {
	return (
		<div style={{height: '50px',width: '100%'}}>
				<div style={{position: 'absolute',width: '100%'}}>
						<div className="k-loading-image" />
				</div>
			</div>
		);
}

 
//현재 시간 
export const getCurrentDate = (format) => {
	return formatDate(new Date(), format);
}

//24시 변경 ( 23:59:59로 변경)
export const getLastTimeDate = (date) => {
	return new Date(new Date(addDays(date, 1)).getTime() - 1000);
}

//시간포멧 변경
export const getFormatDate = (date, format) => {
	return formatDate( new Date(parseDate(date, "yyyy-MM-ddTHH:mm:ss.SSSXXX")),format)
}

export const getFormatToDate = (date, format) => {
	return new Date(formatDate(parseDate(date, "yyyy-MM-ddTHH:mm:ss.SSSXXX"),format));
}



//디버깅
export const Log = (...args) => {
	if(debug) {
		console.log(args);
	}
}

export const calculatePercentage = (part, whole) => {
	return (part / whole) * 100;
}
 
  
/**
* LoadingPanel
* -------------------------------------------------------------------------------------------
* 데이터 조회시 완료 이전 상태에 따라 로딩 화면 표시
* Div 형태
* -------------------------------------------------------------------------------------------
* */
 
 
export const LoadingPanelMarkup = () => {
	return (
	<>
		<div className="k-loading-mask" key={10101}>
				<span className="k-loading-text">Loading</span>
				<div className="k-loading-image" />
				<div className="k-loading-color" />
		</div>
		<style>
		{`
			.k-loading-mask {
				background-color: var(--kendo-color-primary) !important;
				opacity:0.8;
				overflow:hidden;
			}
		`}
		</style>
		</>
	);
}

export const loadingPanelMarkup = () => {
	return (
		<div style={{
			backgroundColor:`var(--kendo-color-primary) !important`,
			opacity:`0.8`,
			overflow:`hidden`,
			zIndex:2000,
			width:`100%`,
			height:`100%`,
			position:`absolute`,
			top:`0`,
			left:`0`
			}}
			key={10101} >
				<span className="k-loading-text">Loading</span>
				<div className="k-loading-image" />
				<div className="k-loading-color" />
		</div>
	);
}
 
export const LoadingPanel = (props) => {
	const { targetRef, tagerClassName } = props;
	const [tagetContent, setSettagetContent] = React.useState(null);

	React.useEffect( () => {
	if(targetRef.current && targetRef.current.querySelector(`${tagerClassName}`)) {
		setSettagetContent(targetRef.current.querySelector(`${tagerClassName}`));
	}
}, []);
return tagetContent
? ReactDOM.createPortal(loadingPanelMarkup(), tagetContent)
: loadingPanelMarkup();
	
};
	
/**
* LoadingPanel
* -------------------------------------------------------------------------------------------
* 데이터 조회시 완료 이전 상태에 따라 로딩 화면 표시
* Tr 형태
* -------------------------------------------------------------------------------------------
* */
 
const loadingPanelMarkupTr = (colSpan) => {
	return (
	<>
		<tr className="k-loading-mask" key={10101}>
			<td style={{colSpan:`${colSpan}`}}>
			<span className="k-loading-text">Loading</span>
			<div className="k-loading-image" />
			<div className="k-loading-color" />
			</td>
		</tr>	
		<style>
		{`
			.k-loading-mask {
			background-color: var(--kendo-color-primary) !important;
			opacity:0.8;
			overflow:hidden;
			}
		`}
		</style>
		</>	
	);
}
 
 
export const LoadingPanelTr = (props) => {
	const { targetRef, tagerClassName, colSpan } = props;
	const [tagetContent, setSettagetContent] = React.useState(null);

	React.useEffect( () => {
		if(targetRef.current && targetRef.current.querySelector(`${tagerClassName}`)) {
			setSettagetContent(targetRef.current.querySelector(`${tagerClassName}`));
		}
	}, []);	
	
	return tagetContent
		? ReactDOM.createPortal(loadingPanelMarkupTr(colSpan), tagetContent)
		: '';
};
 
 
 /**
  * object 관련 
  * -------------------------------------------------------------------------------------------
  * 빈 객체 체크
  * 객체내 key 존재 체크
  * 객체 array 내에 key 체크
  * -------------------------------------------------------------------------------------------
 * */
 export const getKeyByValue = (object, value) => {
  return Object.keys(object).find(key => object[key] === value);
}


export const isEmptyObject = (param) => {
	 if(param === undefined || param === null) {
		 return true;
	 } else {
		 return Object.keys(param).length === 0 && param.constructor === Object;
	 }
 }
 
 export const isExistObjectKey = (ob,key) => {
	 return Object.keys(ob).includes(key);
 }
 
 export const ckJsonFormatString = (str) => {
	 if(str === "") return "{}";
	 let jsonStr = str.replace(/\'/g,'\"'); // 'aaa' -> "aaa"
	 return jsonStr;
 }
 export const isExistItemArray = (arry, value) => {
	if(Array.isArray(arry)) {
		let index =  arry.findIndex((record) => record === value);
		if(index > -1) {
			return true;
		}		
	}
	return false;
}

export const isExistItemObjectArray = (arry, obKey, value) => {
	if(Array.isArray(arry)) {
		let index =  arry.findIndex((record) => record[obKey] === value);
		if(index > -1) {
			return true;
		}
	}
	 return false;
}
 
 //배열 중복 아이템 제거된 배열
export const UniqeArray = (arry) => {
	if(Array.isArray(arry)) {
		const uniqueArr = arry.filter((element, index) => {
			return arry.indexOf(element) === index;
		});
		return uniqueArr;
	}
	return [];
 }
 
 export const deepCopy = (o) => {
	 var result = {};
	 if (typeof o === "object" && o !== null) {
		 for (const i in o) result[i] = deepCopy(o[i]);
	 }
	 else {
		 result = o;
	 }
	 return result;
   }
 
   export const IsJsonString = (str) => {
	 try {
	   var json = JSON.parse(str);
	   return (typeof json === 'object');
	 } catch (e) {
	   return false;
	 }
}
 
 /**
  * 콤퍼넌트 사이즈 observer
  * -------------------------------------------------------------------------------------------
  * 
  * -------------------------------------------------------------------------------------------
  * */
 
export const useComponentSize = () => {
	const [size, setSize] = React.useState({ width: 0, height: 0 });
	const componentRef = React.useRef(null);
	
	React.useEffect(() => {
		const handleResize = () => {
		const { width, height } = componentRef.current?.getBoundingClientRect() ?? { width: 0, height: 0 };
		setSize({ width, height });
		};
	
		handleResize();
	
		window.addEventListener('resize', handleResize);
	
		return () => window.removeEventListener('resize', handleResize);
	}, []);
	
	return [componentRef, size];
}
 
 
export const debounceFunction = (callback, delay) => {
	let timer;
	return (...args) => {
		// 실행한 함수(setTimeout())를 취소
		clearTimeout(timer);
		// delay가 지나면 callback 함수를 실행
		timer = setTimeout(() => callback(...args), delay);
	};
}
 
 
export const  useResizeObserver = (ref, callback, isResize) => {
		 
	 // 1. Custom Hook에서 ResizeObserver 객체를 state로 관리
	 const [observer] = React.useState(
	   new ResizeObserver((entries) => handleResize(entries))
	 );
   
	 // 2. Custom Hook에서 반환하는 변경된 width, height, top, left
	 const [width, setWidth] = React.useState();
	 const [height, setHeight] = React.useState();
	 const [top, setTop] = React.useState();
	 const [left, setLeft] = React.useState();
   
	 // 3. useCallback()을 사용하여 크기가 변경되었을 경우 Callback 함수를 호출한다.
	 const handleResize = React.useCallback(
	   (entries) => {
		 //console.log(entries);
		 // 3-1. 관측된 요소가 없으면 빈 값을 return한다.
		 if (!Array.isArray(entries)) {
		   return;
		 }
   
		 // 3-2. 관측된 요소가 있는 경우 첫 번쨰 항목을 가져온다.
		 const entry = entries[0];
		 const { width, height, top, left } = entry.contentRect;
		 //console.log("-----------",entry.contentRect);
 
		 // 3-3. 변경된 width, height, top, left를 설정한다.
		 setWidth(width);
		 setHeight(height);
		 setTop(top);
		 setLeft(left);
   
		 // 3-4. 콜백함수를 호출한다.
		 if (callback) {
		   debounceFunction(callback(entry), 100);
		 }
	   },
	   [callback]
	 );
 
	 // 4. isResize 값에 따라 관측 시작&종료한다.
	 React.useEffect(() => {
 
		 if(ref.current != null) {
			 if (isResize) observer.observe(ref.current.element);
			 else observer.unobserve(ref.current.element);			
		 }
 
	 }, [isResize]);
 
   // 5. 변경된 width, height, top, left를 반환한다.
   return {width: width, height: height, top: top, left: left};
   //return [width, height, top, left];
 }
 
 
 
 /**
  * mouse 이벤트 관련
  * -------------------------------------------------------------------------------------------
  * 더블클릭 / 일반 클릭 구분
  * -------------------------------------------------------------------------------------------
  * */
 
const initialClickState = {
	 click: 0,
	 props: undefined
}
 
export const useSingleAndDoubleClick = (actionSimpleClick, actionDoubleClick, delay = 250) => {
	 const [state, setState] = React.useState(initialClickState);
 
	 React.useEffect(() => {
		 const timer = setTimeout(() => {
		 // simple click
		 if (state.click === 1) actionSimpleClick(state.props);
			 setState(initialClickState);
		 }, delay);
		 // Double click
		 if (state.click === 2) actionDoubleClick(state.props);
 
		 return () => clearTimeout(timer);
		 
	 }, [state.click]);
 
	 return (e, props) => {
		 e.stopPropagation()
 
		 setState(prev => ({
			 click: prev.click + 1,
			 props
		 }))
	 }
 }
 
 /**
  * 컬러 변환 rgbaToHex
  * -------------------------------------------------------------------------------------------
  * rgbaToHex
  * rgbToHex
  * -------------------------------------------------------------------------------------------
  * */
 
export const rgbaToHex = (colorStr, forceRemoveAlpha = false) => {
	 // Check if the input string contains '/'
	 const hasSlash = colorStr.includes('/')
   
	 if (hasSlash) {
	   // Extract the RGBA values from the input string
	   const rgbaValues = colorStr.match(/(\d+)\s+(\d+)\s+(\d+)\s+\/\s+([\d.]+)/)
   
	   if (!rgbaValues) {
		 return colorStr // Return the original string if it doesn't match the expected format
	   }
   
	   const [red, green, blue, alpha] = rgbaValues.slice(1, 5).map(parseFloat)
   
	   // Convert the RGB values to hexadecimal format
	   const redHex = red.toString(16).padStart(2, '0')
	   const greenHex = green.toString(16).padStart(2, '0')
	   const blueHex = blue.toString(16).padStart(2, '0')
   
	   // Convert alpha to a hexadecimal format (assuming it's already a decimal value in the range [0, 1])
	   const alphaHex = forceRemoveAlpha
		 ? ''
		 : Math.round(alpha * 255)
			 .toString(16)
			 .padStart(2, '0')
   
	   // Combine the hexadecimal values to form the final hex color string
	   const hexColor = `#${redHex}${greenHex}${blueHex}${alphaHex}`
   
	   return hexColor
	 } else {
	   // Use the second code block for the case when '/' is not present
	   return (
		 '#' +
		 colorStr
		   .replace(/^rgba?\(|\s+|\)$/g, '') // Get's rgba / rgb string values
		   .split(',') // splits them at ","
		   .filter((string, index) => !forceRemoveAlpha || index !== 3)
		   .map(string => parseFloat(string)) // Converts them to numbers
		   .map((number, index) => (index === 3 ? Math.round(number * 255) : number)) // Converts alpha to 255 number
		   .map(number => number.toString(16)) // Converts numbers to hex
		   .map(string => (string.length === 1 ? '0' + string : string)) // Adds 0 when length of one number is 1
		   .join('')
	   )
	 }
   }
 
 
  export const rgbToHex = ( colorStr ) => { 
	 /* 
	 ** 컬러값과 쉼표만 남기고 삭제하기. 
	 ** 쉼표(,)를 기준으로 분리해서, 배열에 담기. 
	 */ 
	 var rgb = colorStr.replace( /[^%,.\d]/g, "" ).split( "," ); 
	 if(rgb.length === 4) rgb.pop();
 
 
	 rgb.forEach(function (str, x, arr){    
		 /* 컬러값이 "%"일 경우, 변환하기. */ 
		 if ( str.indexOf( "%" ) > -1 ) str = Math.round( parseFloat(str) * 2.55 ); 
		 
		 /* 16진수 문자로 변환하기. */ 
		 str = parseInt( str, 10 ).toString( 16 ); 
		 if ( str.length === 1 ) str = "0" + str; 
		 
		 arr[ x ] = str; 
	 }); 
	 return "#" + rgb.join( "" ); 
 } 
 
 
 /**
  * react 컴포넌트
  * -------------------------------------------------------------------------------------------
  * ChartWizardPanel
  * CustomDateInput
  * -------------------------------------------------------------------------------------------
  * */
 
 
export const ChartWizardPanel = (props) => {
	 const { targetRef, tagerClassName } = props;
	 const tagetContent = targetRef.current && targetRef.current.querySelector(`${tagerClassName}`);
	 return tagetContent
	   ? ReactDOM.createPortal(props.children, tagetContent)
	   : props.children;
 };
 
 
export const CustomDateInput = (props) => {
	 return (
	   <label style={{display: "flex",}}>
		 <span className='px-3 pt-2'>{props.label}</span>
		 <DateInput {...props} label={undefined} />
	   </label>
	 );
 };

/**
* image 관련 
* -------------------------------------------------------------------------------------------
* ChartWizardPanel
* CustomDateInput
* -------------------------------------------------------------------------------------------
* */
export const loadImage = async (url) => {
  return await fetch(url,{ mode: 'cors',}).then((response) => response.blob());
};

export const getImageType = (url) => {
	if(url) {
		if(url.indexOf("https://s3") > -1) return "s3url";
		if(url.indexOf("base64") > -1) return "base64url";
	}
	return "";

}
export const base64ImageToBlob = (base64Image) => {
	const parts = base64Image.split(/[,:;]/);
	const buffer = Buffer.from(base64Image.replace(/^data:image\/\w+;base64,/, ""),"base64");
	if(buffer) {
		return new Blob([ buffer ],{ type: parts[1]??'image/png' });
	}
	return null;
}
 
export const blobToFile = (blob) => {
	return new File([blob], "image", { type: blob.type });
}

export const toBase64 = file => new Promise((resolve, reject) => {
	const reader = new FileReader();
	reader.readAsDataURL(file);
	reader.onload = () => resolve(reader.result);
	reader.onerror = error => reject(error);
});

export const s3ImageUrlToBase64 = async (url) => {
	const blob = await loadImage(url);
	//console.log("1", blob);
	const file = blobToFile(blob);
	//console.log("2", file);
	const base64 = await toBase64(file);
	//console.log("3", base64);
	return base64??'';
 }


export const setImageWindowSize = (imageSize,backSize) => {
	let h = 0;
	let s = 1;
	let w = 0;
	
	if(imageSize?.height > imageSize?.width) {
		/* 높이 기준 */
		h = Math.min(backSize?.height, imageSize?.height);
		s = Math.round((backSize?.height / imageSize?.height)*1000 )/1000;
		const image_wh_s = Math.round((imageSize?.width / imageSize?.height)*1000 )/1000;
		w = Math.round(h * image_wh_s * s);
	} else {
		/* 넓이 기준 */
		w = Math.min(backSize?.width, imageSize?.width);
		s = Math.round((backSize?.width / imageSize?.width)*1000 )/1000;
		//h = Math.round(w * (imageSize?.height / imageSize?.width));
		const image_wh_s = Math.round((imageSize?.height / imageSize?.width)*1000 )/1000;
		h = Math.round(w * image_wh_s * s);
	}
	return {width: w, height: h, scale: s}
}

export const setImageReSize = (imageSize,backSize) => {
	
	let s = 1;
	let w = imageSize?.width;
	let h = imageSize?.height;

	if(w > backSize?.width) {
		s = Math.round((backSize?.width / w)*1000 )/1000;
		w = Math.round(w * s);
		h = Math.round(h * s);
	}
	if(h > backSize?.height) {
		s = Math.round((backSize?.height / h)*1000 )/1000;
		w = Math.round(w * s);
		h = Math.round(h * s);
	}
	
	return {width: w, height: h, scale: s}
}



/**
* localStorage/sessionStorage 반환값에  관련 변환
* -------------------------------------------------------------------------------------------
* 반환값은 모두 string
* "true", "false" 또는 "undefined"에 대한 처리 
* 항목 자체가 없으면 null 반환
* 항목은 존재하난 값이 없으면 'undefined' 반환
* -------------------------------------------------------------------------------------------
* */

export const getLocalStorageItem = (name) => { 
	//항목이 없으면 null
	//항목의 값이 비었으면 'undefined'
	const value = localStorage.getItem(name);
	if(value === "true" || value === "TRUE") {
		return true;
	} else if(value === "false" || value === "FALSE") {
		return false;
	} else if(value === "undefined") {
		return null;
	} else {
		return value;
	}
}

export const getSessoinStorageItem = (name) => { 
	//항목이 없으면 null
	//항목의 값이 비었으면 'undefined'
	const value = sessionStorage.getItem(name);
	if(value === "true" || value === "TRUE") {
		return true;
	} else if(value === "false" || value === "FALSE") {
		return false;
	} else if(value === "undefined") {
		return null;
	} else {
		return value;
	}
}



 /* 왼쪽사이드 메뉴 커스텀 */
export	const CustomDrawItem = (props) => {
	const {type,...others} = props;
	return (
		<>
			{             
				(type === "image") ? (
					<DrawerItem {...others}>
						<span className="k-icon k-svg-icon k-svg-i-grid" aria-hidden="true">
							<img src={`${process.env.PUBLIC_URL}/front_resource/svg-icons/${others?.image}`} alt="" style={{ width: 24, height: 24 }} />
						</span>
						<span className={'k-item-text'}>{others?.text}</span>
					</DrawerItem>
				) : (type === "icon") ? (
					<DrawerItem {...others}>
						<SvgIcon icon={others?.svgIcon} />
						<span className={'k-item-text'}>{others?.text}</span>
					</DrawerItem>	
				) : (type === "text") ? (
					<DrawerItem {...others}>
						<span className={'k-item-text'}>{others?.text}</span>
					</DrawerItem>	
				) : (type === "profile") ? (
					<DrawerItem {...others}>
						<div className='user-container' > 
							<img src={`${process.env.PUBLIC_URL}/front_resource/svg-icons/default_avatar_icon.svg`} alt="user avatar"/> 
							<h1>Jaxons Danniels</h1> 
							<div className="user-email">jaxons.daniels@company.com</div> 
						</div>
					</DrawerItem>	
				) : (
					<DrawerItem {...others}>
						<span className={'k-item-text'}>{others?.text}</span>
					</DrawerItem>	
				)
			}
		</>
	)
};





/* S3 upload URL 및 file id 조회 - S3 이미지 파일 업로드 */
export const updateImage = async (data, file_name, prefix, errorCallback) => {
	let message = "";
	if(data) {
		//S3 URL 조회 및 File ID 조회
		let result = await apiPost({url:`/v1/file/signed-upload-url`,body:{file_name:file_name, prefix:prefix}});
		if(result?.success) {
			const blob = base64ImageToBlob(data);
			if(blob) {
				//S3 파일 업로드
				let result2 = await s3AapiPut({url:result.data?.signedUrl,body:blob});
				if(result2) {
					console.log(`${prefix} 파일 등록`);
					return result.data?.id; //성공
				} else {
					message = `${message} 파일업로드 실패.`;
				}			
			}
		} else {
			message = `${message} ${result?.message}.`;
		}
	}
	message = `${message} 데이터 없음.`;
	if(errorCallback) errorCallback(message);
	return undefined; //실패
}


/* S3 upload URL 및 file id 조회 - S3 문서 파일 업로드 */
export const updateDocument = async (file, file_name, prefix, errorCallback) => {
	let message = "";
	if(file) {
		//S3 URL 조회 및 File ID 조회
		let result = await apiPost({url:`/v1/file/signed-upload-url`,body:{file_name:file_name, prefix:prefix}});
		if(result?.success) {
					
			//S3 파일 업로드
			let result2 = await s3AapiPut({url:result.data?.signedUrl,body:file});
			if(result2) {
				console.log(`${prefix} 파일 등록`);
				return result.data?.id; //성공
			} else {
				message = `${message} 파일업로드 실패.`;
			}			
			
		} else {
			message = `${message} ${result?.message}.`;
		}
	}
	message = `${message} 데이터 없음.`;
	if(errorCallback) errorCallback(message);
	return undefined; //실패
}


/* iamport 인증결과 조회 */
export const getCertificationInfo = async (imp_uid) => {
	if(imp_uid && imp_uid !== "") {
		return await apiPost({url:`/v1/iamport/iamport-certifications`,body:{imp_uid:imp_uid}});
	}
	return undefined; //실패
}



/**
* ShowImageButtom
* -------------------------------------------------------------------------------------------
* 버튼 클릭하면 확대 이미지 창 오픈
* -------------------------------------------------------------------------------------------
* */
export const ShowImageButtom = (props) => {
	const { value } = props;
	const [visible, setVisible] = React.useState(false);
	const [windowSize, setWindowSize ] = React.useState({width:window.innerWidth-100, height:window.innerHeight-100});

	const toggleWindow  = () => {
		setVisible(!visible);
	}

	React.useEffect(() => {
			const img = new Image();
			img.src = value;
			img.onload = function() {
				const size = setImageReSize({width:img.width, height:img.height},{width:window.innerWidth-100, height:window.innerHeight-100});
				setWindowSize({...size,height: size.height + 90});
			}
	},[visible]);


	if ( !value || value === "") {
		return <div  className="mx-2"><Button svgIcon={infoSolidIcon} fillMode={'solid'} themeColor={'warning'} type="button"/></div>
	}
	return (
		<div  className="mx-2">
			<Button svgIcon={fileImageIcon} type="button" fillMode={'solid'} themeColor={'success'} onClick={()=> value && toggleWindow()	} />
			{visible && 
				<>
				<Window 
					className='image-window'
					draggable={false}
					title={``} 
					onClose={toggleWindow} 
					width={windowSize?.width??350} height={windowSize?.height??350}
				>
 					<img
						src={value}
						alt=""
						style={{ width: "100%", height: "auto", border: `1px solid var(--kendo-color-border)`}}
					/>
				</Window>
				<style>
				{`
					
					.image-window {
						margin: 20px;
						width: 100%;
						height: 100%;
						min-width: 300px;
						min-height: 360px;
						background: #ffffff;
						box-shadow: 4px 3px 10px 3px #00000016 !important;
						border-radius: 10px;
						font-family: 'Roboto', sans-serif;
						font-size: 14px;
					}					
				`}
				</style>
				</>
			}
		</div>

	);
};

/**
* ShowImageButtom
* -------------------------------------------------------------------------------------------
* 이미지 클릭하면 확대 이미지 창 오픈
* -------------------------------------------------------------------------------------------
* */
export const ShowImageImg = (props) => {
	const { value, defaultImage, height, width, isPopup, title} = props;
	const [visible, setVisible] = React.useState(false);
	const [windowSize, setWindowSize ] = React.useState({width:window.innerWidth-100, height:window.innerHeight-100});

	const toggleWindow  = () => {
		setVisible(!visible);
	}

	React.useEffect(() => {
		if(value) {
			const img = new Image();
			img.src = value;
			img.onload = function() {
				const size = setImageReSize({width:img.width, height:img.height},{width:window.innerWidth-100, height:window.innerHeight-100});
				setWindowSize({...size,height: size.height + 90});
			}			
		}

	},[visible]);

	return (
		<div className="mx-1">
			<img
					height={height??'auto'}
					width={width??'auto'}
					className='img-selecor'
					src={value? value : defaultImage ? defaultImage: emptyImage}
					alt="image_file"
					onClick={()=> value && toggleWindow()	}
					style={{ borderRadius: '8px', objectFit: 'cover' }}
			/>
			{visible && isPopup && 
				<>
				<Window 
					className='image-window'
					resizable={true}
					draggable={true}
					title={title??``} 
					initialWidth={windowSize?.width??350} initialHeight={windowSize?.height??350}
					onClose={toggleWindow} 
				>
 					<img
						src={value}
						alt=""
						style={{ width: "100%", height: "auto", border: `1px solid var(--kendo-color-border)`, borderRadius: '8px' }}
					/>
				</Window>
				</>
			}
			<style>
			{`
				
				.image-window {
					margin: 20px;
					width: 100%;
					height: 100%;
					background: #ffffff;
					box-shadow: 4px 3px 10px 3px #00000016 !important;
					border-radius: 10px;
					font-family: 'Roboto', sans-serif;
					font-size: 14px;
				}					
			`}
			</style>
		</div>

	);
};

/**
* 마킹 개인정보
* -------------------------------------------------------------------------------------------
* 주민번호
* 계좌번호
* 이메일
* 폰번호
* 이름
* -------------------------------------------------------------------------------------------
* */

export const maskingRrn = (number) => {
	if(number) {
		return number.substring(0, number.length - 6) + "******";
	}
	return "";
  
}
export const maskingAccountNumber = (accountNumber) => {
	if(accountNumber) {
	  const mask = "*".repeat(accountNumber.split("-").at(-1).length);
  	return accountNumber.substring(0, accountNumber.length - mask.length) + mask;	
	}
	return "";
}

export const maskingEmail = (email) => {
	if(email) {
  	const mask = "*".repeat(email.split("@")[0].length - 1);
  	return email[0] + mask + email.slice(mask.length + 1, email.length);
	}
	return "";
}

export const maskingPhoneNumber = (phoneNumber) => {
	if(phoneNumber) {
		const values = phoneNumber.split("-");
		values[1] = "*".repeat(values[1].length);
		return values.join("-");
	}
	return "";
}
export const maskingName = (name) => {
	if(name) {
		if (name.length <= 2) {
			return name.replace(name.substring(0, 1), "*");
		}

		return (
			name[0] +
			"*".repeat(name.substring(1, name.length - 1).length) +
			name[name.length - 1]
		);
	}
	return "";

}

/* 의료기관 데이터 가공 */
export const setHospitalData2 = (datas) => {
	return datas?.map((data) => {
		const {config,...rest } = data;
		 const obExtinfo = (config === "" || !config) ? {} : JSON.parse(config);
		const newData = Object.assign(
			{
				...rest, 
				status: rest?.status, 
				status_name: statusDef[rest?.status], 
				type: hospitalTypeDef[rest?.type],
				updated: getFormatToDate(rest?.updated,"yyyy/MM/dd"),
				created: getFormatToDate(rest?.created,"yyyy/MM/dd"),
			}, 
			obExtinfo);
		return {...newData};
 });	  
}

/* 의료기관 데이터 가공 */
export const setHospitalData= (datas) => {
	return datas?.map((data) => {
		const {config,...rest } = data;
		 const obExtinfo = (config === "" || !config) ? {} : JSON.parse(config);
		const newData = Object.assign(
			{
				...rest, 
				status: statusDef[rest?.status], 
				status_name: statusDef[rest?.status], 
				type: hospitalTypeDef[rest?.type],
				updated: getFormatToDate(rest?.updated,"yyyy/MM/dd"),
				created: getFormatToDate(rest?.created,"yyyy/MM/dd"),
			}, 
			obExtinfo);
		return {...newData};
 });	  
}


/**
 * DataGrid 커스텀 cell 컴포넌트
 * @param {*} props 
 * @returns 
 */

/* 평가 별점 cell */
export const ReviewRankCell = (props) => {
	const {dataItem, totalCount} = props;
	const satisfaction = dataItem[props?.field] || 0;
	
	const renderStars = () => {
		const stars = [];
		for (let i = 0; i < totalCount; i++) {
			if(i < satisfaction) {
				stars.push(<SvgIcon icon={starIcon} style={{color: '#ffce2a'}} key={i} />);
			} else {
				stars.push(<SvgIcon icon={starOutlineIcon} key={i} />);
			}
		}	
		return stars;	
	}
	
  return (
    <td {...props.tdProps} colSpan={1} >
        <span className="reviews">
          {renderStars()} <span className="text-info">{satisfaction}/{totalCount}</span>
        </span>
    </td>
  )
};




export const resizeFile = (file, width, height, imageType, imageQuality, rotation,outputType) =>
	new Promise((resolve) => {                    
		Resizer.imageFileResizer(                    
			file,
			width??200,
			height??200,
			imageType??'PNG',
			imageQuality??100,
			rotation??0,
			(uri) => {resolve(uri)},
			outputType??'base64'
		);
	});


export const BadgeSpan = (props) => {
	const {colorStyle,text} = props;
	return (
      <span
        className={props?.className}
        style={{
          ...colorStyle,
          padding: '4px 12px',
          borderRadius: '16px',
          fontSize: '14px',
          display: 'inline-block',
          fontWeight: '500' 
        }}
      >
				{props?.children}
        {text && text}
      </span>
  );
}


/**
 * 한화 표현
 */
export const convertKoreanPrice = (price) => {
	if (!price) return '0원';
	
	const units = ['', '만', '억', '조'];
	let result = '';
	let num = price;
	let unitIndex = 0;
	
	while (num > 0) {
		const current = num % 10000;
		if (current > 0) {
			result = `${current}${units[unitIndex]} ${result}`;
		}
		num = Math.floor(num / 10000);
		unitIndex++;
	}
	
	return result.trim() + '원';
}