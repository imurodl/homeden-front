/**
 * TreatmentPlanEditPanel
 *-------------------------------------------------------------------------------------------

 *-------------------------------------------------------------------------------------------
 */
import React, { useRef } from 'react';
import Enumerable from "linq";
import { Card, CardTitle, CardBody, CardHeader, CardSubtitle} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { minusOutlineIcon} from '@progress/kendo-svg-icons';
import { Popup } from '@progress/kendo-react-popup'
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { Checkbox } from '@progress/kendo-react-inputs';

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
 } from 'components/report3/useCheckup3Stores'
 
import { 
  useSelectHospitalStore,
} from 'libs';

import { ListBoxItem } from 'components/common/ListBoxItem';
import { DRAW_INFO_ITEMS } from 'data/defineDatas';



//치료아이템 수정 판넬
export const TreatmentPlanEditPanel = React.memo(
	(props) => {
	const {width,height} = props;
	const {checkup3Data, setCheckup3Data} = useCheckup3DataStore();                     //작업 원내검진 데이터
	const {selectHospital} = useSelectHospitalStore();	                        				//선택 작업 의료기관
	const {treatmentItemList} = useTreatmentItemListStore();														//치료 항목 리스트

	const [treatmentItemType, setTreatmentItemType] = React.useState([]);
	const [currentTreatmentItem, setCurrentTreatmentItem] = React.useState([]);
	const [config, setConfig] = React.useState({});

	const [popupShow, setPopupShow] = React.useState([]);
	const [reportCheckItems, setReportCheckItems] = React.useState([]);
	const [reportBoilerplateConfigs, setReportBoilerplateConfigs] = React.useState([]);
	const itemRefs = useRef([]);


	/* config 초기화 */
	React.useEffect(() => {
		if(selectHospital?.config) {
			setConfig(JSON.parse(selectHospital?.config));
		} else {
			setConfig({});
		}
	}, [selectHospital]);

	/* 병원 상담 전달 체크 항목 */
	const configCheckItems = React.useMemo(() => {
    if(config && config?.consultant_check_items) {
      return config?.consultant_check_items
    } else {
      return [];
    }
  }, [config?.consultant_check_items]);

	/* 병원 상담 전달 상용구 항목 */
  const boilerplateConfigs = React.useMemo(() => {
    if(config && config?.consultant_boilerplate_texts ) {
      return config?.consultant_boilerplate_texts
    } else {
      return [];
    }
  }, [config?.consultant_boilerplate_texts]);

	
	/* 검진데이터의 상담 전달 체크 항목 */
	React.useEffect(() => {
		if(checkup3Data?.consultant_messages?.consultant_check_items) {
			setReportCheckItems(checkup3Data?.consultant_messages?.consultant_check_items);
		}
	}, [checkup3Data?.consultant_messages?.consultant_check_items]);

	/* 검진데이터의 상담 전달 상용구 항목 */
	React.useEffect(() => {
		if(checkup3Data?.consultant_messages?.consultant_boilerplate_texts) {
			setReportBoilerplateConfigs(checkup3Data?.consultant_messages?.consultant_boilerplate_texts);
		}
	}, [checkup3Data?.consultant_messages?.consultant_boilerplate_texts]);

	/* 상담 전달 체크 항목 체크 여부*/
	const isChecked = React.useCallback((name) => {
		return reportCheckItems.includes(name);
	}, [reportCheckItems]);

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


	/* 원본 데이터 변경에 따른 치료계획 타입 변경 */
	React.useEffect(() => {
		//치료계획 타입 추가 (name 중복 제거)
		if(checkup3Data?.treatment_plan) {

			//type 존재하는 항목만 (초기 개발단계에서 데이터 구조 변경에 따른 조치)
			const typeCheckDatas = Enumerable.from(checkup3Data?.treatment_plan).where(item => (item.type !== null && item.type !== undefined)).toArray();

			//치료계획 타입 추가 (name 중복 제거)
			let uniqueItems = Enumerable.from(typeCheckDatas).distinct(item => item.name)
			.select(x => ({name: x?.name, code: x?.code, ai_key: x?.ai_key, type: x?.type, count: 0}))
			.toArray();

			//치료계획 항목별 갯수 조회
			uniqueItems = uniqueItems.map(item => {
				const count = Enumerable.from(checkup3Data?.treatment_plan).where(x => x.name === item.name).count();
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
			//count가 0인 아이템 가장 뒤로
			bTreatmentItemType.sort((a, b) => {
				if (a.count === 0 && b.count !== 0) return 1;
				if (a.count !== 0 && b.count === 0) return -1;
				return 0;
			});


			setTreatmentItemType(bTreatmentItemType);
		}
	}, [checkup3Data?.treatment_plan]);


	/* 표시된 치료항목 리스트 변경 (기존 선택 비활성)*/
	React.useEffect(() => {
		//treatmentItemType의 name이 존재하면 desabled false처리
		if(treatmentItemList.length > 0 && treatmentItemType.length > 0) {
			const newTreatmentItemList = treatmentItemList.map(item => {
				return {...item, disabled: treatmentItemType.some(type => type.name === item.name)};
			});
			setCurrentTreatmentItem(newTreatmentItemList);
		}
	}, [treatmentItemList, treatmentItemType]);




	/* 치료항목별 데이터 조회 */
	const getTypeItems = (selItem) => {
		return checkup3Data?.treatment_plan.filter(item => item?.code === selItem?.code);
	}

	/* 치아위치 변경 및 항목수 변경 저장 */
	const changeToothPosition = React.useCallback((selItem,changeData) => {

		//type 존재하는 항목만
		const targetData = Enumerable.from(changeData).where(item => (item.type !== null && item.type !== undefined)).toArray();

		 //1. 기존 treatment_plan에서 code가 같은 아이템은 모두 삭제
		let newTreatmentPlan = checkup3Data?.treatment_plan.filter(item => item?.code !== selItem?.code);
		
		//2. 새로운 아이템 추가
		if(targetData.length > 0) {
			newTreatmentPlan = newTreatmentPlan.concat(targetData);
		} else {
			// treatmentItemType에서 해당 아이템 제거
			const aTreatmentItemType = treatmentItemType.filter(item => item?.code !== selItem?.code);
			setTreatmentItemType(aTreatmentItemType);
		}
console.log("xxx", newTreatmentPlan);
		setCheckup3Data({...checkup3Data, treatment_plan: newTreatmentPlan});
	}, [checkup3Data]);

	/* 치료항목 추가 (1개의 아이템 기본 추가)*/
	const addTreatmenPlan = React.useCallback((value) => {
		const newType = { ai_key: value?.ai_key, code: value?.code, name: value?.name, type: value?.type, count: 0};
		setTreatmentItemType([...treatmentItemType, newType]);
	
	}, [checkup3Data, treatmentItemType]);

	/* 치료항목 삭제 */
	const deleteTreatmenPlan = React.useCallback((data) => {
		//1. checkup3Data?.treatment_plan에서 모든 아이템 삭제
		let newTreatmentPlan = checkup3Data?.treatment_plan.filter(item => item?.code !== data?.code);
		setCheckup3Data({...checkup3Data, treatment_plan: newTreatmentPlan});

		// treatmentItemType에서 해당 아이템 제거
		const aTreatmentItemType = treatmentItemType.filter(item => item?.code !== data?.code);
		setTreatmentItemType(aTreatmentItemType);

	}, [checkup3Data, treatmentItemType]);


	/* 검진데이터의 상담 전달 체크 항목 변경 */
	const changeCheckItem = React.useCallback((name, checked) => {
		let newCheckedItems = reportCheckItems.slice();
		if(checked) {
			newCheckedItems.push(name);
		} else {
			newCheckedItems = newCheckedItems.filter(item => item !== name);
		}
		setCheckup3Data(
			{
				...checkup3Data, 
				consultant_messages: {...checkup3Data?.consultant_messages, consultant_check_items: newCheckedItems}
			}
		);
	}, [reportCheckItems, checkup3Data]);

	/* 검진데이터의 상담 전달 상용구 항목 변경 */
	const changeBoilerPlateConfig =  React.useCallback((data) => {
		setCheckup3Data(
			{
				...checkup3Data, 
				consultant_messages: {...checkup3Data?.consultant_messages, consultant_boilerplate_texts: data}
			}
		);	
	}, [checkup3Data]);




	return (
		<div className='d-flex flex-row'>
			{ /* 치료계획 판넬 */}
			<Card className="m-2" style={{width: `400px`,height: `${height}`, minHeight: '600px'}}>
				<CardHeader className="p-2" 
					style={{display: 'flex',justifyContent:'space-between', borderBottom: 'solid 1px var(--kendo-color-border)'}}
					>	
						<CardTitle><h4><span>치료계획</span></h4></CardTitle>
				</CardHeader>					
		
				<CardBody className='d-flex flex-column w-100'>
					{ /* 치료항목 추가 */}
							<DropDownList 
								className='mb-2'
								label="치료항목 추가"
								style={{width: '330px', height: '35px'}} 
								data={currentTreatmentItem} 
								value={null}
								dataItemKey="code" textField="name" 
								skipDisabledItems={true} 
								onChange={(e) => {addTreatmenPlan(e.value)}}
							/>
							
					{ /* 치료항목 표시 */

						treatmentItemType.map((item, index) => {
							if (!itemRefs.current[index]) {
								itemRefs.current[index] = React.createRef();
							}
							return (
								<div className='d-flex flex-row' key={index} >

									<div className='my-1 d-flex flex-row align-items-center' 
										style={{height: '55px',width: '330px', cursor: 'pointer'}}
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
											<>
												{ 
													item?.type === 0 ? (
														<ToothSelectPanel selItem={item} data={getTypeItems(item)} onSave={(changeData) => changeToothPosition(item, changeData)} onClose={() => togglePopup(index)} />
													) : item?.type === 1 ? (
														<ToothTopBottomSelectPanel selItem={item} data={getTypeItems(item)} onSave={(changeData) => changeToothPosition(item, changeData)} onClose={() => togglePopup(index)} />
													) : (
														<ToothTotalSelectPanel selItem={item} data={getTypeItems(item)} onSave={(changeData) => changeToothPosition(item, changeData)} onClose={() => togglePopup(index)} />
													)
												}
											</>
											)}
										</Popup>

										{/* 치료항목 표시 */}
										<div className='my-1 ml-1 border rounded-lg d-flex justify-content-between align-items-center'
											style={{height: '55px',width: '200px', backgroundColor: '#f0f0f0', cursor: 'pointer'}}
											onClick={() => togglePopup(index)}
										>
											<span className='pl-4'> {item?.name} </span>
											<span className='pr-4' style={{fontWeight: 'bold'}}> {`${item?.count}개`} </span>
										</div>
									</div>

									{ /* 삭제 버튼 */
										(!DRAW_INFO_ITEMS.includes(item?.ai_key)) && (
											<div className='ml-1 my-1 d-flex align-items-start'>
												<Button
													className='p-0 align-items-center'
													size={'large'}
													svgIcon={minusOutlineIcon}
													type="button"
													fillMode={'clear'}
													style={{height: '50px',color: '#ff0000'}}
													onClick={() => deleteTreatmenPlan(item)}
												/>
											</div>
										)
									}
								</div>
							)
						})
					}
					<span className='my-2 text-danger'>* 갯수가 0인 치료항목은 저장되지 않습니다.</span>   
				</CardBody>
			</Card>

			{ /* 상담 전달 사항 판넬 */}
			<Card className="m-2" style={{width: `400px`,height: `${height}`, minHeight: '600px'}} >
				<CardHeader className="p-2" 
					style={{display: 'flex',justifyContent:'space-between', borderBottom: 'solid 1px var(--kendo-color-border)'}}
					>	
						<CardTitle><h4><span>상담 전달 사항</span></h4></CardTitle>
				</CardHeader>
				<CardBody className='d-flex flex-column w-100'>
					{/* 상담 전달 체크 항목 */}
					<div className="d-flex flex-wrap">
						{ configCheckItems.length > 0 && 
							configCheckItems.map((item, index) => {
								return (
									<div key={index} className="m-2 d-flex flex-row align-items-center">
										<Checkbox
											checked={isChecked(item)}
											label={item}
											onChange={(e) => {
												changeCheckItem(item, e?.target?.value);
											}}
										/>
									</div>
								)
							})
						}
					</div>
					{/* 상담 전달 상용구 항목 */}
					<div className='d-flex flex-column'> 
						<ListBoxItem 
							dropDownLabel={"상담 상용구 선택"} 
							defaultDatas={boilerplateConfigs} 
							datas={reportBoilerplateConfigs} 
							onUpdate={changeBoilerPlateConfig}
						/>   
						<span className='mx-3 my-2 text-danger'>* 실제 치료방식은 예상과 다를 수 있습니다.</span>   
					</div>
				</CardBody>
			</Card>
			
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
