/**
 * CheckupDataEditPanel
 *-------------------------------------------------------------------------------------------

 *-------------------------------------------------------------------------------------------
 */
 import React from 'react';
 import { Badge, BadgeContainer } from '@progress/kendo-react-indicators';
 import { DropDownButton } from '@progress/kendo-react-buttons';
 import { plusIcon, checkOutlineIcon } from '@progress/kendo-svg-icons';
 import { Chip, ChipList } from '@progress/kendo-react-buttons';

 import {
  Card,
  CardHeader,
  CardBody,
} from "@progress/kendo-react-layout";

import { 
	useCheckup3SelectDataStore, 
	useAddNewReportItemStore, 
	useSelectShapeDataStore, 
	useCheckup3CurrentSelectReportTypeStore 
} from 'components/report3/useCheckup3Stores'
import { DRAW_INFO_ITEMS, DR_CHECKUP_COLORS, defItemNameKor  } from 'data/defineDatas';



const REPORT_ITEM_TYPES = [
	{
		text: 'AI',
		value: 'ai_report',
		selectedIconSvg: checkOutlineIcon
	},
	{
		text: '원내 검진 수정',
		value: 'checkup_result',
		selectedIconSvg: checkOutlineIcon
	}
];



//드로우 뷰어
 export const CheckupDataEditPanel = (props) => {
	const {editMode} = props;
	const {selectData} = useCheckup3SelectDataStore();            								//선택된 리포트(이미지) 데이터
	const {setAddNewReportItem} = useAddNewReportItemStore(); 										//추가 리포트 아이템
	const {setSelectShapeData} = useSelectShapeDataStore();												//선택된 객체 데이터
	const {currentSelectReportType, setCurrentSelectReportType} = useCheckup3CurrentSelectReportTypeStore(); //선택된 리포트 타입

	/* 추가 버튼 클릭 */
	const clickAddButtonItem = (e,key) => {
		setSelectShapeData(null);
		setAddNewReportItem({key:key, type: e?.item});
	}

	/* AI or 원내 선택 변경 */
	const changeReportItemType = (e) => {
		setCurrentSelectReportType(e?.target?.props?.value);
	}
	
	return (
		<Card className='mt-3 ' style={{display: 'flex', flex: 1}}>
			<CardHeader className='pb-0'>
				<div className='d-flex justify-content-start'>
					<h4>검진항목</h4>
					<ChipList 
							className='mx-3 d-flex justify-content-start'
							data={REPORT_ITEM_TYPES} 
							value={currentSelectReportType}
							selection={'single'}
							chip={props => 
								<Chip className='m-1 pr-3'
									{...props} 
									onClick={changeReportItemType} 
									selectedSvgIcon={props.dataItem.selectedIconSvg}
									themeColor={'info'} 
								/>
							} 
						/>
				</div>
			</CardHeader>		
			<CardBody className='pt-3 px-2 pb-2 d-flex flex-wrap w-100' style={{borderTop: '1px solid var(--kendo-color-border)'}}>
				{
					(selectData && Object.keys(selectData).length > 0) &&
					Object.entries(selectData).map(([key, value], index) => 
						DRAW_INFO_ITEMS.includes(key) && (
							<div className='mx-3 my-1 border rounded d-flex justify-content-between' key={index} style={{height: '55px',width: '230px', backgroundColor: 'var(--light)'}}>
								<BadgeContainer className='d-flex align-items-center' key={index} style={{height: '55px'}}>
									<span className='pl-4'> {defItemNameKor[key]} </span>
									<Badge 
										align={{ vertical: 'top', horizontal: 'start' }} 
										positions={'inside'}
										cutoutBorder={false}
										size={'large'} rounded={'medium'}
										style={{background:`${DR_CHECKUP_COLORS[key]}`}}
									>
										{value?.length}
									</Badge>
								</BadgeContainer>
								{editMode && 
									<DropDownButton 
										size={'small'} 
										fillMode={'solid'} 
										rounded={'small'} 
										svgIcon={plusIcon} 
										style={{width: '55px', color: 'white',background:`${DR_CHECKUP_COLORS[key]}`}}
										items={['rect','circle']}
										onItemClick={(e) => clickAddButtonItem(e,key)} 
									/>
								}
						</div>
						
					)	
					)
				}
			</CardBody>
		</Card>	
	);

};