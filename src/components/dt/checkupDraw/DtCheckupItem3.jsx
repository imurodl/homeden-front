/**
 * DtCheckupItem3
 *-------------------------------------------------------------------------------------------
 * DtCheckupItem1 bool 타입의 검진 항목 (뷰/에디트)
 * 
 *-------------------------------------------------------------------------------------------
 */
 import React from 'react';
 import {GridLayout, GridLayoutItem} from "@progress/kendo-react-layout";
 import { Checkbox } from '@progress/kendo-react-inputs';
 import useImage from 'use-image';
 import { DR_CHECKUP_COLORS, defItemNameKor, boolItems  } from 'data/defineDatas';



export const DtCheckupItem3 = React.memo(
	(props) => {
	const {data, onChange} = props;

	//console.log("DtCheckupItem3",data);

	return (
		
		<GridLayout
			className='my-3'
			align={{vertical: "top"}}
			rows={Array.from({ length: boolItems.length/1 }, () => ({height: 55}))}
			cols={Array.from({ length: 1 }, () => ({width: 330}))}
			gap={{rows: 1, cols: 0}}
		> 
		{
			Object.entries(data).map(([key, value], index) => 
				boolItems.includes(key) && (
					<GridLayoutItem className={`box box-${index} round-item`} key={index}>
						<Checkbox size={'medium'} name={key} label={defItemNameKor[key]} checked={value?.value} 
							onChange={ (e) => {
								onChange({type:'string', value: e?.value }, key, 'bool');
							}} 
						/>
					</GridLayoutItem>		
				)	
			)

		}
		<style>
        {`
			.round-item {
                border-style: solid;
				border-color: var(--kendo-color-border);
				border-width: 1px;
				border-radius: var(--kendo-spacing-2, 0.5rem);
				padding: 10px;
            }
		`}
      	</style>
		</GridLayout>
		
	);

});