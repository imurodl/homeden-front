/**
 * ConsultantEditPanel
 *-------------------------------------------------------------------------------------------

 *-------------------------------------------------------------------------------------------
 */
import React, { useRef } from 'react';
import Enumerable from "linq";
import { Card, CardTitle, CardBody, CardHeader, CardSubtitle, CardFooter} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { playSmIcon,videoExternalIcon } from '@progress/kendo-svg-icons';
import { Popup } from '@progress/kendo-react-popup'
import { TextArea, NumericTextBox } from '@progress/kendo-react-inputs';
import { Grid, GridColumn } from '@progress/kendo-react-grid';
import { MultiColumnComboBox } from '@progress/kendo-react-dropdowns';

import { MessageDialog } from 'components/common/MessageDialog';
import { 
	ToothSelectPanel, 
	ToothTopBottomSelectPanel, 
	ToothTotalSelectPanel, 
	TopBottomAreaImage, 
	TotalAreaImage, 
	ToothImage 
} from 'components/report3/Checkup3Common';

import { 
  useCheckup3DataStore,
  useTreatmentItemListStore,
	useTreatmentOptionListStore
 } from 'components/report3/useCheckup3Stores'




import { 
	convertKoreanPrice,
	BadgeSpan,
  useSelectHospitalStore,
} from 'libs';

import { SimpleInlineEditGrid } from 'components/Grid/SimpleInlineEditGrid'
import { DropDownCell } from 'components/Grid/GridCellComponent';
import { ContractualPrecautionsEditor } from './ContractualPrecautionsEditor';
import { DocumentListEditor } from './DocumentListEditor';
import { TreatmentSchedulePanel } from './TreatmentSchedulePanel';
import { PaymentSchedulePanel } from './PaymentSchedulePanel';
import { TreatmentItemInfo } from './TreatmentItemInfo';
import { DRAW_INFO_ITEMS } from 'data/defineDatas';


const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "part", dir: "asc"}];
const INITIAL_DATA_STATE = {
	sort: INITIAL_SORT,
	take: 10,
	skip: 0,
};




/* 작업수행 Cell */
const CommandCell = props => {
	const { dataItem, dataList, optionList, onChangeData } = props;
	const [selectedOption, setSelectedOption] = React.useState(null);

	/* 초기 옵션 자동 선택 */
	React.useEffect(() => {
		if(optionList && dataItem) {
			const Option = optionList.find(option => option.code === dataItem.option_code);
			setSelectedOption(Option);
		}
	}, [optionList, dataItem]);

	/* 선택된 옵션 변경 처리 */
	const handleOptionChange = (event) => {
		const selected = event.target.value; //선택옵션
		setSelectedOption(selected);		
		// 선택된 옵션의 정보로 데이터 업데이트
		if (selected) {
			const newData = dataList.map(item => {	
				if(item.id === dataItem.id) {
					return {...item, option_name: selected.name, price: selected.price, option_code: selected.code};
				}
				return item;
			});
			onChangeData(newData);
		}
	};

	return (
		<td className="k-command-cell">
			<MultiColumnComboBox
				data={optionList}
				value={selectedOption}
				onChange={handleOptionChange}
				textField="name"
				dataItemKey="code"
				columns={[
					{ field: 'name', header: '옵션명', width: '200px' },
					{ field: 'price', header: '가격', width: '100px', format: '{0:n0}' }
				]}
				style={{ width: '100%' }}
			/>
		</td>
	);
};

const FinalPriceEditor = (props) => {
	const {togglePriceEdit, isEditPrice, data, changePrice} = props;

	return (
		<>
		<div className='d-flex align-items-center'>
			<span className='text-right text-primary' style={{fontWeight: 'bold'}}> 최종가격 </span>
			<Button
					className='ml-2'
					size={'small'}
					themeColor={'primary'}
					fillMode={'outline'}
					onClick={togglePriceEdit}
				>
					{isEditPrice ? '결정' : '수정'}
				</Button>
		</div>
		<div className='d-flex align-items-center'>
			{isEditPrice ? (
				<NumericTextBox 
					min={0} 
					value={data?.treatment_plan_final_price ?? 0} 
					width={200} 
					onChange={changePrice}
				/>
			) : (
				<span className='pr-4 text-right text-primary' style={{fontWeight: 'bold'}}>
					{convertKoreanPrice(data?.treatment_plan_final_price ?? 0)}
				</span>
			)}
		</div>
	</>
	)
}


export const TreatmentPlanItems = (props) => {
	const {selItem, data, onSave, onClose} = props;
	const [msg, setMsg] = React.useState({visible:false});
	const {treatmentOptionList} = useTreatmentOptionListStore();
	const [optionList, setOptionList] = React.useState([]);
	const [dataList, setDataList] = React.useState(initDataGrid(data));
	

	React.useEffect(() => {
	}, [dataList]);

	//초기 설정 (id 추가)
	function initDataGrid(items)  {	
		const newData = items.map((item,index ) => (
			{ ...item, id: index+1, inEdit: false}
		));	
		return newData;
	};


	/* 옵션 리스트 조회 */
	React.useEffect(() => {
		if(treatmentOptionList && selItem) {
			const filteredOptions = treatmentOptionList.filter(option => option.item_code === selItem.code);
			setOptionList(filteredOptions);
		}
	}, [treatmentOptionList, selItem]);

	/* 옵션 변경 처리 */
	const handleChangeData = (changeData) => {		
		setDataList(changeData);
	}

	/* 전체 선택 처리 */
	const handleSelectAll = () => {
		const updatedData = dataList.map(item => ({
			...item,
			select: 1
		}));
		setDataList(updatedData);
	}

	/* 전체 취소 처리 */
	const handleUnselectAll = () => {
		const updatedData = dataList.map(item => ({
			...item,
			select: 0
		}));
		setDataList(updatedData);
	}

	/* 저장 버튼 클릭 */
	const handleSave = () => {
		//dataList의 select 항목을 boolean에서 0,1로 변경


		const newDataList = dataList.map(item => ({
			...item,
			select: (Number(item.select) === 1) ? 1 : 0
		}));


		onSave?.(newDataList);
		onClose?.();
	}

	return (
		<div style={{ padding: '10px'}}>
			<MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
			<div style={{backgroundColor: 'white', padding: '10px'}}>
				{/* 전체 선택/취소 버튼 추가 */}
				<div className="d-flex mb-2">
					<Button className="mr-2" themeColor={'primary'} onClick={handleSelectAll}>전체 선택</Button>
					<Button onClick={handleUnselectAll}>전체 취소</Button>
				</div>
				<SimpleInlineEditGrid
					dataItemKey={DATA_ITEM_KEY}
					initialSort={INITIAL_SORT}
					gridData={dataList}
					isShowToolBar={false}
					height={'300px'}
					columns={[
						{ type: "text", field: "select", editor:"boolean", title: `선택`, width:"50px", editable:true, filterable: false, sortable:false, columnMenu:false},
						{ type: "text", field: "part", title: `부위`, width:"80px", editable:false, filterable: false, sortable:true, columnMenu:false},
						{ type: "text", field: "", title: `옵션`, width:"300px", editable:false, filterable: false, sortable:false, 
							cells:{data:(props) => <CommandCell {...props} dataList={dataList} optionList={optionList} onChangeData={handleChangeData}/>}
						},
						{ type: "number", editor: "numeric", field: "price", title: `가격`, width:"200px", editable:true, filterable: false, sortable:true, columnMenu:false},
					]}
					onChange={handleChangeData}
				/>
			</div>
			{/* 처리 버튼 */}
			<div className='pt-3 d-flex justify-content-end'>
				<Button className='mr-2' themeColor={'primary'} onClick={handleSave}> 저장</Button>
				<Button themeColor={'base'} onClick={() => {onClose?.()}}>닫기</Button>
			</div>

		</div>
	);
};








//치료아이템 수정 판넬
export const ConsultantEditPanel = React.memo(
	(props) => {
	const {checkup3Data, setCheckup3Data} = useCheckup3DataStore();                     //작업 원내검진 데이터
	const {selectHospital} = useSelectHospitalStore();	                        				//선택 작업 의료기관

	const [treatmentItemType, setTreatmentItemType] = React.useState([]);
	const [config, setConfig] = React.useState({});
	const [popupShow, setPopupShow] = React.useState([]);
	const [consultantMessages, setConsultantMessages] = React.useState([]);
	const itemRefs = useRef([]);
	const [openTreatmentItemInfo, setOpenTreatmentItemInfo] = React.useState({visible:false, data:null});
	const [isEditPrice, setIsEditPrice] = React.useState(false);  // 가격 수정 모드 상태 추가



	/* config 초기화 */
	React.useEffect(() => {
		if(selectHospital?.config) {
			setConfig(JSON.parse(selectHospital?.config));
		} else {
			setConfig({});
		}
	}, [selectHospital]);

	// popupShow 초기화
	React.useEffect(() => {
		if (treatmentItemType.length > 0) {
			setPopupShow(new Array(treatmentItemType.length).fill(false));
		}
	}, [treatmentItemType]);

	// popup 토글 함수
	const togglePopup = (index) => {
		setPopupShow(prev => {
			const newPopupShow = [...prev];
			newPopupShow[index] = !newPopupShow[index];
			return newPopupShow;
		});
	};	


	/* 검진데이터의 상담 전달 항목 */
	React.useEffect(() => {
		if(checkup3Data?.consultant_messages?.consultant_check_items && checkup3Data?.consultant_messages?.consultant_boilerplate_texts) {
			let messages = checkup3Data?.consultant_messages?.consultant_check_items.concat(checkup3Data?.consultant_messages?.consultant_boilerplate_texts);
			setConsultantMessages(messages);
		}
	}, [checkup3Data?.consultant_messages]);


	/* 계약상 주의사항 (검진데이터 우선, 없으면 병원config 데이터)*/
	const contractualPrecautionsConfig = React.useMemo(() => {	
		if(checkup3Data?.contractual_precautions?.content && checkup3Data?.contractual_precautions?.content !== "") {
			return checkup3Data?.contractual_precautions?.content;	
		} else if(config?.contractual_precautions?.content) {
			return config?.contractual_precautions?.content;
		} else {
			return "";
		}
	}, [checkup3Data?.contractual_precautions, config?.contractual_precautions]);


	/* 원본 데이터 변경에 따른 치료계획 타입 변경 */
	React.useEffect(() => {
		//치료계획 타입 추가 (name 중복 제거)
		if(checkup3Data?.treatment_plan_final) {

			//치료계획 타입 추가 (name 중복 제거)
			let uniqueItems = Enumerable.from(checkup3Data?.treatment_plan_final).distinct(item => item.name)
			.select(x => ({name: x?.name, code: x?.code, ai_key: x?.ai_key, type: x?.type, count: 0}))
			.toArray();

			//치료계획 항목별 갯수 조회
			uniqueItems = uniqueItems.map(item => {
				const count = Enumerable.from(checkup3Data?.treatment_plan_final).where(x => x.name === item.name).count();
				return {...item, count: count};
			});

			/* 치료항목 정렬 로직 변경  */
			//1.DRAW_INFO_ITEMS.includes(item?.ai_key) 인 아이템은 맨처음에 순서대로 위치
			//2. 나머지 아이템은 치료항목 타입 리스트에 존재하는 아이템은 치료항목 code 리스트 순서대로 위치
			
			// DRAW_INFO_ITEMS와 일반 아이템 분리
			const drawInfoItems = uniqueItems.filter(item => DRAW_INFO_ITEMS.includes(item?.ai_key));
			const normalItems = uniqueItems.filter(item => !DRAW_INFO_ITEMS.includes(item?.ai_key));

			// 일반 아이템을 code 순서대로 정렬 (I를 제외한 숫자로 정렬)
			normalItems.sort((a, b) => {
				return a.code.replace('I', '').localeCompare(b.code.replace('I', ''));
			});

			// DRAW_INFO_ITEMS 순서대로 정렬
			drawInfoItems.sort((a, b) => {
				const indexA = DRAW_INFO_ITEMS.indexOf(a.ai_key);
				const indexB = DRAW_INFO_ITEMS.indexOf(b.ai_key);
				return indexA - indexB;
			});

			// 최종 정렬된 배열 생성
			uniqueItems = [...drawInfoItems, ...normalItems];

			//기존 treatmentItemType에서 name이 같은 아이템 제거
			const aTreatmentItemType = treatmentItemType.filter(item => !uniqueItems.some(x => x.name === item.name));
			//treatment_plan 기준 아이템 추가
			const bTreatmentItemType = [...aTreatmentItemType, ...uniqueItems];
	
			setTreatmentItemType(bTreatmentItemType);

		}
	}, [checkup3Data?.treatment_plan_final]);



	/* 치료항목별 데이터 조회 */
	const getTypeItems = React.useCallback((selItem) => {
		if(selItem && checkup3Data?.treatment_plan_final) {
			return checkup3Data?.treatment_plan_final.filter(item => item?.code === selItem?.code);
		} else {
			return [];
		}
	}, [checkup3Data?.treatment_plan_final]);

	const getTypeItemSelectCount = React.useCallback((selItem) => {
		if(selItem && checkup3Data?.treatment_plan_final) {
			return checkup3Data?.treatment_plan_final.filter(item => item?.code === selItem?.code && item?.select === 1).length;
		} else {
			return 0;
		}
	}, [checkup3Data?.treatment_plan_final]);

	const getTypePrice = (items) => {
		if(items) {
			return items.reduce((acc, item) => acc + item?.price, 0)??0;
		} else {
			return 0;
		}
	}
	const getTypeSelectPrice = (items) => {
		//select가 1인 아이템만 조회
		if(items) {
			return items.reduce((acc, item) => acc + (item?.price * Number(item?.select)), 0)??0;
		} else {
			return 0;
		}
	}


	/* 상담 메모 변경 */
	const handleTextChange = React.useCallback((e) => {
		setCheckup3Data({...checkup3Data, consultant_memo: e.target.value});
	}, [checkup3Data]);


	/* 계약상 주의사항 변경 */
	const updateContractualPrecautions = (data) => {
		setCheckup3Data({...checkup3Data, contractual_precautions: {content: data}});
	};

	/* 문서 변경 */
	const updateDocument = (fileList) => {
		setCheckup3Data({...checkup3Data, documents: fileList});
	}


	/* 치료 항목 및 옵션 변경 저장 */
	const treatmentPlanChange = React.useCallback((selItem,changeData) => {
		//1. 기존 treatment_plan_final code가 같은 아이템은 모두 삭제
		let newTreatmentPlan = checkup3Data?.treatment_plan_final.filter(item => item?.code !== selItem?.code);
		//2. 새로운 아이템 추가
		newTreatmentPlan = newTreatmentPlan.concat(changeData);
		setCheckup3Data({...checkup3Data, treatment_plan_final: newTreatmentPlan});
		
	}, [checkup3Data]);

	/* 검진데이터로 갱신 */
	const updateTreatmentPlanFromCheckupData = () => {
		//treatment_plan 기준으로 treatment_plan_final 데이터 갱신
		//조건 1. treatment_plan에 존재하는  treatment_plan_final항목 유지
		//조건 2. treatment_plan에 존재하지 않는  treatment_plan_final항목은 삭제

		if (!checkup3Data?.treatment_plan) {
			return;
		}

		// 현재 treatment_plan_final 데이터 가져오기
		const currentFinalPlan = checkup3Data?.treatment_plan_final || [];

		// treatment_plan의 code와 part를 기준으로 새로운 treatment_plan_final 생성
		const newFinalPlan = checkup3Data.treatment_plan.map(planItem => {
			// 기존 treatment_plan_final에서 동일한 code와 part를 가진 항목 찾기
			const existingItem = currentFinalPlan.find(
				finalItem => finalItem.code === planItem.code && finalItem.part === planItem.part
			);

			// 기존 항목이 있으면 그 값을 유지하고, 없으면 기본값으로 설정
			return {
				...planItem,
				option_code: existingItem?.option_code || null,
				option_name: existingItem?.option_name || '',
				price: existingItem?.price || 0,
				select: existingItem?.select || 1
			};
		});


		// 새로운 treatment_plan_final 설정
		setCheckup3Data({...checkup3Data,treatment_plan_final: newFinalPlan});
		
	}

	/* 최종가격 변경 */
	const changePrice = (e) => {
		setCheckup3Data({...checkup3Data, treatment_plan_final_price: e.target.value});
	}

	/* 가격 수정 모드 토글 */
	const togglePriceEdit = () => {
		setIsEditPrice(!isEditPrice);
	}



	return (
		<div className='d-flex flex-row'>
			
			<div className='d-flex flex-column'>
				<TreatmentItemInfo data={openTreatmentItemInfo}  setData={setOpenTreatmentItemInfo} />
				{ /* 치료계획 판넬 */}
				<Card className="m-2" style={{width: `420px`}}>
					<CardHeader className="p-2 d-flex justify-content-between" style={{borderBottom: 'solid 1px var(--kendo-color-border)'}}>	
						<CardTitle><h4><span>최종치료계획</span></h4></CardTitle>
						<div className='d-flex flex-row justify-content-end'>
          		<Button type="button" themeColor='primary' fillMode={'outline'} size={'small'} onClick={updateTreatmentPlanFromCheckupData}> 검진데이터로 갱신 </Button>
         		</div>
					</CardHeader>							
					<CardBody className='d-flex flex-column' style={{overflowY: 'auto'}}>
		
						{ /* 치료항목 표시 */
							treatmentItemType.map((item, index) => {
								if (!itemRefs.current[index]) {
									itemRefs.current[index] = React.createRef();
								}
								return (
									<div className='d-flex flex-row' key={index} >

										<div className='my-1 d-flex flex-row align-items-center' 
											style={{height: '55px',width: '400px', cursor: 'pointer'}}
											ref={itemRefs.current[index]} 
											>
											{/* 치료항목 이미지 표시 */}
											<div className='my-1 border rounded-lg' style={{height: '55px',width: '130px'}} onClick={() => togglePopup(index)}>
												{
													item?.type === 0 ? (
														<ToothImage selItem={item} datas={getTypeItems(item)} />
													) : item?.type === 1 ? (
														<TopBottomAreaImage selItem={item} datas={getTypeItems(item)} />
													) : (
														<TotalAreaImage selItem={item} datas={getTypeItems(item)} />
													)
												}
											</div>
											
											{/* 치료항목 팝업 표시 */}
											<Popup 
												anchor={itemRefs.current[index].current} 
												show={popupShow[index]} 
												popupClass={'popup-tooth-content'}
												animate={false}
											>
												{popupShow[index] && (
													<TreatmentPlanItems 
														selItem={item} 
														data={getTypeItems(item)} 
														onSave={(changeData) => treatmentPlanChange(item, changeData)} 
														onClose={() => togglePopup(index)} 
													/>
												)}
											</Popup>

											{/* 치료항목 표시 */}
											<div className='my-1 ml-1 border rounded-lg d-flex justify-content-between align-items-center'
												style={{height: '55px',width: '220px', backgroundColor: '#f0f0f0', cursor: 'pointer'}}
												onClick={() => togglePopup(index)}
											>
												<span className='pl-2' style={{width: '40%'}}> {item?.name} </span>
												<span className='text-right' style={{width: '20%',fontWeight: 'bold'}}> {`${getTypeItemSelectCount(item)}개`} </span>
												<span className='pr-2 text-right' style={{width: '40%',fontWeight: 'bold'}}> {`${convertKoreanPrice(getTypePrice(getTypeItems(item)))}`} </span>
											</div>
										</div>

										{ /* 추가정보 버튼 */
											<div className='ml-1 my-1 d-flex align-items-center'>
											<Button
												className='align-items-center'
												size={'small'}
												svgIcon={videoExternalIcon}
												type="button"
												//fillMode={'solid'}
												//themeColor={'dark'}
												//style={{width: '25px', height: '25px', borderRadius: '50%'}}
												onClick={() => {setOpenTreatmentItemInfo({visible:true, data:item})}}
											/>
										</div>
										}
									</div>
								)
							})
						}
					</CardBody>
					<CardFooter className="p-2 d-flex flex-column" style={{borderTop: 'solid 1px var(--kendo-color-border)'}}>
						{/* 가격 항목 */}
						<div className='my-2 d-flex justify-content-between'>
							<span className='pr-4 text-right' style={{fontWeight: 'bold'}}> 전체합계 </span>
							<span className='pr-4 text-right' style={{fontWeight: 'bold'}}>{convertKoreanPrice(getTypePrice(checkup3Data?.treatment_plan_final))}</span>
						</div>
						<div className='my-2 d-flex justify-content-between'>
							<span className='pr-4 text-right text-primary' style={{fontWeight: 'bold'}}> 선택합계 </span>
							<span className='pr-4 text-right text-primary' style={{fontWeight: 'bold'}}>{convertKoreanPrice(getTypeSelectPrice(checkup3Data?.treatment_plan_final))}</span>
						</div>

						<div className='my-2 d-flex justify-content-between'>
							
							<div className='d-flex align-items-center'>
								<span className='text-right text-primary' style={{fontWeight: 'bold'}}> 최종가격 </span>
								<Button
										className='ml-2'
										size={'small'}
										themeColor={'primary'}
										fillMode={'outline'}
										onClick={togglePriceEdit}
									>
										{isEditPrice ? '확인' : '수정'}
									</Button>
							</div>
							<div className='d-flex align-items-center'>
								{isEditPrice ? (
									<NumericTextBox 
										min={0} 
										value={checkup3Data?.treatment_plan_final_price ?? 0} 
										width={200} 
										onChange={changePrice}
									/>
								) : (
									<span className='pr-4 text-right text-primary' style={{fontWeight: 'bold'}}>
										{convertKoreanPrice(checkup3Data?.treatment_plan_final_price ?? 0)}
									</span>
								)}
							</div>
							
						</div>

					</CardFooter>
				</Card>


				{ /* 상담 전달 사항 판넬 */}
				<Card className="m-2" style={{width: `420px`}}>
					<CardHeader className="p-2 d-flex justify-content-between" style={{borderBottom: 'solid 1px var(--kendo-color-border)'}}>	
						<CardTitle><h4><span>상담 전달사항</span></h4></CardTitle>
					</CardHeader>							

					<CardBody className='d-flex flex-column w-100'>
						<div className="pb-4 d-flex flex-wrap">
							{ 
								consultantMessages.map((item, index) => {
									return (
										<BadgeSpan className='mx-1' key={index} colorStyle={{ backgroundColor: 'var(--kendo-color-info-subtle-active)', color: 'black' }} >
											{item}
										</BadgeSpan>
									)
								})
							}
						</div>
						<CardSubtitle><h5><span>상담 메모</span></h5></CardSubtitle>
						<TextArea autoFocus={false} maxLength={500} value={checkup3Data?.consultant_memo??""} onChange={(e) => handleTextChange(e)} style={{width: "100%", backgroundColor: 'var(--kendo-color-info-subtle)'}} />
					</CardBody>
				</Card>
			</div>
			


			<div className='d-flex flex-column'>
				{ /* 수납일정 */}
				<PaymentSchedulePanel reportId={checkup3Data?.id} width={"550px"} height={"200px"} />
				{ /* 예상 치료 종료 시기 */}
				<TreatmentSchedulePanel reportId={checkup3Data?.id} width={"550px"} height={"200px"}	/> 
				{ /* 치료보증 안내 및 발급 서류 */}
				<DocumentListEditor data={checkup3Data?.documents??[]} width={"550px"} height={"100px"} onUpdate={updateDocument}	/>
				{ /* 계약상 주의사항 안내 */}
				<ContractualPrecautionsEditor data={contractualPrecautionsConfig} width={"550px"} height={"150px"} onUpdate={updateContractualPrecautions}/>
			</div>


			<style>
					{`
						.popup-tooth-content {
							padding: 10px;
							border: 1px solid #ccc;
							border-radius: 4px;
							background-color: #f0f0f0;
						}
						 .k-list-item.k-disabled {
							display: none !important;
						}
					`}
				</style>
		</div>

	)
});
