/**
 * DtCheckupItem1
 *-------------------------------------------------------------------------------------------
 * DtCheckupItem1 draw객체 타입의 검진 항목 (뷰/에디트)
 * 
 *-------------------------------------------------------------------------------------------
 */
 import React from 'react';
 import {GridLayout, GridLayoutItem} from "@progress/kendo-react-layout";
 import { Badge, BadgeContainer } from '@progress/kendo-react-indicators';
 import { DropDownButton, DropDownButtonItem } from '@progress/kendo-react-buttons';
 import { plusIcon } from '@progress/kendo-svg-icons';
 import useImage from 'use-image';
 import { DR_CHECKUP_COLORS, drawItems, defItemNameKor  } from 'data/defineDatas';

export const DtCheckupItem1 = React.memo(
	(props) => {
	const {data, onAddShape} = props;
	
	const clickButtonItem = (e,key) => {
		onAddShape({key:key, type: e?.item})
	}


	return (
		
		<GridLayout
			className='my-3'
			align={{vertical: "top"}}
			rows={Array.from({ length: drawItems.length }, () => ({height: 55}))}
			cols={Array.from({ length: 1 }, () => ({width: 330}))}
			gap={{rows: 1, cols: 0}}
		> 
		{
			Object.entries(data).map(([key, value], index) => 
				drawItems.includes(key) && (
					<GridLayoutItem className={`box box-${index} round-item`} key={index} style={{display: 'flex',justifyContent:'space-between'}}>
						<BadgeContainer key={index}>
							<span className='pl-4' style={{width:"80px", alignContent: "center"}}> {defItemNameKor[key]} </span>
							<Badge 
								align={{ vertical: 'top', horizontal: 'start' }} 
								positions={'inside'}
								cutoutBorder={false}
								size={'medium'} rounded={'medium'}
								style={{background:`${DR_CHECKUP_COLORS[key]}`}}
							>
								{value?.length}
							</Badge>

						</BadgeContainer>
							<DropDownButton 
								size={'small'} 
								fillMode={'solid'} 
								rounded={'medium'} 
								svgIcon={plusIcon} 
								style={{color: 'white',background:`${DR_CHECKUP_COLORS[key]}`}}
								items={['rect','circle']}
								onItemClick={(e) => clickButtonItem(e,key)} 
							/>

					
					</GridLayoutItem>		
				)	
			)
		}
		</GridLayout>
		
	);

});