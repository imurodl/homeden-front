/**
 * DtCheckupItem2
 *-------------------------------------------------------------------------------------------
 * DtCheckupItem1 string 타입의 검진 항목 (뷰/에디트)
 * 
 *-------------------------------------------------------------------------------------------
 */
 import React from 'react';
 import {GridLayout, GridLayoutItem} from "@progress/kendo-react-layout";
 import { RadioGroup } from '@progress/kendo-react-inputs';
 import useImage from 'use-image';
 import { DR_CHECKUP_COLORS, defItemNameKor, stringItems  } from 'data/defineDatas';


 
  export const checkItemsDef = {
	hygiene_status: [{label: '우수', value: 'excellent'},{label: '보통', value: 'average'},{label: '개선필요', value: 'improvement_required'}],
	malocclusion: [{label: '없음', value: 'none'},{label: '존재', value: 'exists'},{label: '교정중', value: 'orthodontic_treatment_in_progress'}],
	gingivitis: [{label: '없음', value: 'none'},{label: '경증', value: 'mild'},{label: '중증', value: 'severe'}],
	calculus: [{label: '없음', value: 'none'},{label: '경증', value: 'mild'},{label: '중증', value: 'severe'}]
  }


export const DtCheckupItem2 = React.memo(
	(props) => {
	const {data, onChange} = props;
	//console.log("DtCheckupItem2",data);


	return (
		
		<GridLayout
			className='my-3'
			align={{vertical: "top"}}
			rows={Array.from({ length: stringItems.length }, () => ({height: 55}))}
			cols={Array.from({ length: 1 }, () => ({width: 330}))}
			gap={{rows: 1, cols: 0}}
		> 
		{
			Object.entries(data).map(([key, value], index) => 
				stringItems.includes(key) && (
					<GridLayoutItem className={`box box-${index} round-item`} key={index} style={{display: 'flex', flex: 2}}>
						<span style={{width:"80px", alignContent: "center"}}> {defItemNameKor[key]} </span>
						<RadioGroup 
							data={checkItemsDef[key]} 
							layout={'horizontal'}
							value={value?.value}
							onChange={ (e) => {
								onChange({type:'string', value: e?.value }, key, 'string');
							}} 
							style={{height:"26px"}}
						/>
						
					</GridLayoutItem>		
				)	
			)

		}
		</GridLayout>
		
		
	);

});