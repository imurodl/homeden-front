/**
 * TreatmentPlanEditPanel
 *-------------------------------------------------------------------------------------------

 *-------------------------------------------------------------------------------------------
 */
import React, { useRef } from 'react';
import Enumerable from "linq";
import { Card, CardTitle, CardBody, CardHeader, CardSubtitle} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { minusOutlineIcon, warningIcon, plusIcon } from '@progress/kendo-svg-icons';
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

// 치료항목 연관성 매핑 (ai_key 기준)
const TREATMENT_RELATIONS = {
  'crown': ['endo', 'core'],      // 크라운 → 신경치료, 코어
  'implant': ['bone_graft']       // 임플란트 → 뼈이식
};

//치료아이템 수정 판넬
export const TreatmentPlanEditPanel = React.memo(
	(props) => {
	const {width, height, imageWarnings} = props;
	const {checkup3Data, setCheckup3Data} = useCheckup3DataStore();                     //작업 원내검진 데이터
	const {selectHospital} = useSelectHospitalStore();	                        				//선택 작업 의료기관
	const {treatmentItemList} = useTreatmentItemListStore();															//치료 항목 리스트

	const [treatmentItemType, setTreatmentItemType] = React.useState([]);
	const [currentTreatmentItem, setCurrentTreatmentItem] = React.useState([]);
	const [config, setConfig] = React.useState({});

	const [popupShow, setPopupShow] = React.useState([]);
	const [reportCheckItems, setReportCheckItems] = React.useState([]);
	const [reportBoilerplateConfigs, setReportBoilerplateConfigs] = React.useState([]);
	const itemRefs = useRef([]);

	// 치아번호 불일치 경고 존재 여부 확인
	const hasImageWarnings = imageWarnings && Object.keys(imageWarnings).length > 0;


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

			/* 치료항목 순서 유지 - 원본 순서대로 */
			// 원본 순서를 유지하기 위해 첫 등장 인덱스 저장
			const firstAppearanceIndex = new Map();
			checkup3Data?.treatment_plan.forEach((item, index) => {
				const key = item.name;
				if (!firstAppearanceIndex.has(key)) {
					firstAppearanceIndex.set(key, index);
				}
			});

			// uniqueItems를 원본 순서대로 정렬
			uniqueItems.sort((a, b) => {
				const indexA = firstAppearanceIndex.get(a.name) ?? Number.MAX_VALUE;
				const indexB = firstAppearanceIndex.get(b.name) ?? Number.MAX_VALUE;
				return indexA - indexB;
			});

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
		//treatmentItemType의 name이 존재하면 disabled true 처리
		//DRAW_INFO_ITEMS에 포함된 디폴트 항목들은 드롭다운에서 제외
		if(treatmentItemList.length > 0) {
			const newTreatmentItemList = treatmentItemList
				.filter(item => !DRAW_INFO_ITEMS.includes(item?.ai_key)) // 디폴트 항목 제외
				.map(item => {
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

		// 원래 위치 찾기
		const originalIndex = checkup3Data?.treatment_plan.findIndex(item => item?.code === selItem?.code);
		
		//1. 기존 treatment_plan에서 code가 같은 아이템은 모두 삭제
		let filteredPlan = checkup3Data?.treatment_plan.filter(item => item?.code !== selItem?.code);
		
		//2. 새로운 아이템을 원래 위치에 삽입
		let newTreatmentPlan;
		if(targetData.length > 0) {
			if (originalIndex !== -1) {
				// 원래 위치에 삽입
				newTreatmentPlan = [
					...filteredPlan.slice(0, originalIndex),
					...targetData,
					...filteredPlan.slice(originalIndex)
				];
			} else {
				// 원래 위치가 없으면 끝에 추가
				newTreatmentPlan = [...filteredPlan, ...targetData];
			}
		} else {
			newTreatmentPlan = filteredPlan;
			// treatmentItemType에서 해당 아이템 제거
			const aTreatmentItemType = treatmentItemType.filter(item => item?.code !== selItem?.code);
			setTreatmentItemType(aTreatmentItemType);
		}

		setCheckup3Data({...checkup3Data, treatment_plan: newTreatmentPlan});
	}, [checkup3Data, treatmentItemType]);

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

	/* 해당 치료항목에서 치아번호 추출 */
	const extractToothNumbers = React.useCallback((sourceItem) => {
		const sourceItems = getTypeItems(sourceItem);
		return sourceItems.map(item => item.part).filter(part => part !== null && part !== undefined);
	}, [checkup3Data?.treatment_plan]);

	/* 연관 치료항목 찾기 */
	const findRelatedTreatmentItems = React.useCallback((sourceAiKey) => {
		const relatedAiKeys = TREATMENT_RELATIONS[sourceAiKey] || [];
		return relatedAiKeys.map(aiKey => 
			treatmentItemList.find(item => item.ai_key === aiKey)
		).filter(item => item !== undefined);
	}, [treatmentItemList]);

	/* 연관 항목 추가 */
	const addRelatedTreatmentItems = React.useCallback((sourceItem) => {
		const relatedItems = findRelatedTreatmentItems(sourceItem.ai_key);
		if (relatedItems.length === 0) return;

		// 원본 항목의 치아번호 추출
		const toothNumbers = extractToothNumbers(sourceItem);
		if (toothNumbers.length === 0) return;

		let newTreatmentPlan = [...(checkup3Data?.treatment_plan || [])];
		let newTreatmentItemType = [...treatmentItemType];

		relatedItems.forEach(relatedItem => {
			// 이미 해당 연관 항목이 존재하는지 확인
			const existingItem = treatmentItemType.find(item => item.code === relatedItem.code);
			
			if (!existingItem) {
				// treatmentItemType에 추가
				const newType = { 
					ai_key: relatedItem.ai_key, 
					code: relatedItem.code, 
					name: relatedItem.name, 
					type: relatedItem.type, 
					count: toothNumbers.length 
				};
				newTreatmentItemType.push(newType);

				// 각 치아번호에 대해 치료계획 데이터 추가
				toothNumbers.forEach(toothNumber => {
					newTreatmentPlan.push({
						ai_key: relatedItem.ai_key,
						code: relatedItem.code,
						name: relatedItem.name,
						type: relatedItem.type,
						part: toothNumber
					});
				});
			} else {
				// 기존 항목이 있으면 치아번호만 추가
				const existingToothNumbers = extractToothNumbers(existingItem);
				const newToothNumbers = toothNumbers.filter(tn => !existingToothNumbers.includes(tn));
				
				if (newToothNumbers.length > 0) {
					newToothNumbers.forEach(toothNumber => {
						newTreatmentPlan.push({
							ai_key: relatedItem.ai_key,
							code: relatedItem.code,
							name: relatedItem.name,
							type: relatedItem.type,
							part: toothNumber
						});
					});

					// count 업데이트
					const updatedType = newTreatmentItemType.find(item => item.code === relatedItem.code);
					if (updatedType) {
						updatedType.count += newToothNumbers.length;
					}
				}
			}
		});

		// 데이터 업데이트
		setTreatmentItemType(newTreatmentItemType);
		setCheckup3Data({...checkup3Data, treatment_plan: newTreatmentPlan});
	}, [checkup3Data, treatmentItemType, treatmentItemList, extractToothNumbers, findRelatedTreatmentItems]);


	return (
		<div className='treatment-plan-container'>
			{ /* 치료계획 판넬 */}
			<Card className="m-2 d-flex flex-column treatment-plan-panel">
				<CardHeader className="panel-header p-3" 
					style={{
						display: 'flex',
						alignItems: 'center',
						backgroundColor: '#f8f9fa',
						boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
						borderRadius: '8px 8px 0 0',
						height: '64px',
						flex: '0 0 auto'
					}}
					>	
					<div className="header-title-container">
						<h4 className="header-title">치료계획</h4>
						<div className="header-divider"></div>
						<div className="header-subtitle">치식별 치료내역을 계획하세요</div>
					</div>
				</CardHeader>						
		
				<CardBody className='d-flex flex-column w-100 p-1' style={{flex: 'none', overflowY: 'auto'}}>
					{/* 치아번호 불일치 경고 메시지 */}
					{hasImageWarnings && (
						<div className="tooth-number-warning">
							<div className="warning-icon">
								<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
									<circle cx="12" cy="12" r="10"></circle>
									<line x1="12" y1="8" x2="12" y2="12"></line>
									<line x1="12" y1="16" x2="12.01" y2="16"></line>
								</svg>
							</div>
							<div className="warning-message">
								올바르지 않은 사진입력이 있습니다. 치아번호를 확인 후 수정해주세요
							</div>
						</div>
					)}

					{ /* 치료항목 추가 */}
					<div className="treatment-dropdown-container">
						<DropDownList 
							className='mb-2 homeden-dropdown treatment-dropdown'
							label="치료항목 추가"
							style={{width: '100%', maxWidth: '330px'}} 
							data={currentTreatmentItem} 
							value={null}
							dataItemKey="code" textField="name" 
							skipDisabledItems={true} 
							onChange={(e) => {addTreatmenPlan(e.value)}}
						/>
					</div>
							
					{ /* 치료항목 표시 */}
					<div className="treatment-item-list">
						{treatmentItemType.map((item, index) => {
							if (!itemRefs.current[index]) {
								itemRefs.current[index] = React.createRef();
							}
							// 추가 항목 여부 확인 (DRAW_INFO_ITEMS에 포함되지 않으면 추가 항목)
							const isAddedItem = !DRAW_INFO_ITEMS.includes(item?.ai_key);
							
							return (
								<div className='d-flex flex-row w-100 justify-content-between treatment-row' key={index} >
									{/* 치식 부분과 치료항목 */}
									<div className='d-flex flex-row align-items-center' 
										style={{height: '55px', flex: 1}}
										ref={itemRefs.current[index]} 
										>
										{/* 치료항목 이미지 표시 - 세련된 디자인 */}
										<div 
											className='tooth-image-container'
											style={{
												height: '55px', 
												width: '170px', 
												minWidth: '170px', 
												flexShrink: 0,
												border: '1px solid #e0e0e0',
												boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
												overflow: 'hidden',
												backgroundColor: '#ffffff',
												cursor: 'pointer',
												borderRadius: '8px'
											}} 
											onClick={() => togglePopup(index)}
										>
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
											animate={true}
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

										{/* 치료항목 표시 - 추가 항목은 흰색, 기존 항목은 회색 */}
										<div className={`treatment-item ${!isAddedItem ? 'treatment-item-default' : 'treatment-item-custom'}`}
											style={{
												height: '55px', 
												backgroundColor: isAddedItem ? '#ffffff' : 'var(--homeden-bg-light)', 
												cursor: 'pointer',
												border: '1px solid #e0e0e0',
												boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
												borderRadius: '8px',
												position: 'relative'
											}}
											onClick={() => togglePopup(index)}
										>
											<span className={`treatment-item-name ${!isAddedItem ? 'default-item-name' : ''}`}> 
												{item?.name} 
											</span>
											<div className="item-count-container">
												{!isAddedItem && (
													<div className="default-item-badge" title="자동 검진 항목 (수정 제한)">자동</div>
												)}
												<span className={`treatment-item-count ${!isAddedItem ? 'default-item-count' : ''}`}> 
													{`${item?.count}개`} 
												</span>
											</div>
										</div>
									</div>

									{ /* 추가/삭제 버튼 - 고정 위치 */}
									{DRAW_INFO_ITEMS.includes(item?.ai_key) ? (
										// 디폴트 항목: + 버튼 표시 (연관 항목이 있는 경우만)
										TREATMENT_RELATIONS[item?.ai_key] ? (
											<div className='add-button-container' style={{width: '40px', flexShrink: 0}}>
												<Button
													className='add-button'
													size={'large'}
													svgIcon={plusIcon}
													type="button"
													fillMode={'clear'}
													style={{height: '50px', color: '#0073FF'}}
													onClick={() => addRelatedTreatmentItems(item)}
													title={`${item?.name}과 연관된 치료항목 추가`}
												/>
											</div>
										) : (
											<div className='add-button-container' style={{width: '40px', flexShrink: 0}}></div>
										)
									) : (
										// 추가 항목: - 버튼 표시
										<div className='delete-button-container' style={{width: '40px', flexShrink: 0}}>
											<Button
												className='delete-button'
												size={'large'}
												svgIcon={minusOutlineIcon}
												type="button"
												fillMode={'clear'}
												style={{height: '50px',color: '#ff0000'}}
												onClick={() => deleteTreatmenPlan(item)}
											/>
										</div>
									)}
								</div>
							)
						})}
					</div>
				</CardBody>
			</Card>

			{ /* 상담 전달 사항 판넬 */}
			<Card className="m-2 d-flex flex-column consultation-panel" >
				<CardHeader className="panel-header p-3" 
					style={{
						display: 'flex',
						alignItems: 'center',
						backgroundColor: '#f8f9fa',
						boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
						borderRadius: '8px 8px 0 0',
						height: '64px',
						flex: '0 0 auto'
					}}
					>	
					<div className="header-title-container">
						<h4 className="header-title">상담 전달 사항</h4>
						<div className="header-divider"></div>
						<div className="header-subtitle">환자 상담시 필요한 내용</div>
					</div>
				</CardHeader>
				<CardBody className='d-flex flex-column w-100 p-1' style={{flex: 'none', overflowY: 'auto'}}>
					{/* 상담 전달 체크 항목 */}
					<div className="d-flex flex-wrap consultation-check-items">
						{ configCheckItems.length > 0 && 
							configCheckItems.map((item, index) => {
								return (
									<div key={index} className="consultation-check-item">
										<Checkbox
											className="modern-checkbox"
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
					<div className='d-flex flex-column w-100 consultation-boilerplate'> 
						<ListBoxItem 
							dropDownLabel={"상담 상용구 선택"} 
							defaultDatas={boilerplateConfigs} 
							datas={reportBoilerplateConfigs} 
							onUpdate={changeBoilerPlateConfig}
						/>   
						<div className="message-notices">
							<div className="treatment-info">* <span className="badge-example">자동</span> 표시된 항목은 이전 검진단계의 결과로 자동 설정된 항목입니다.</div>
							<div className="treatment-warning">* 검진단계에서 검출된 항목은 치아번호가 입력되어 있으나 구강내 특이성으로 인해 수정이 필요할 수 있습니다.</div>
							<div className="treatment-warning">* 검출된 갯수에 맞게 치아번호를 입력되어야 저장이 가능합니다.</div>
							<div className="treatment-warning">* 추가 치료항목들은 부위 선택에 따라 갯수가 반영되며, 갯수가 0인 치료항목은 저장되지 않습니다.</div>
						</div>
					</div>
				</CardBody>
			</Card>
			
			<style>
					{`
						.treatment-plan-container {
							display: flex;
							flex-direction: row;
							width: 100%;
							flex-wrap: wrap;
						}
						
						.treatment-plan-panel {
							flex: 1;
							min-width: 450px;
							height: auto;
						}
						
						.consultation-panel {
							flex: 1;
							min-width: 400px;
							height: auto;
						}

						.tooth-number-warning {
							display: flex;
							align-items: center;
							padding: 12px 16px;
							margin: 0 5px 12px;
							background-color: #fff0f0;
							border-left: 4px solid #ff3333;
							border-radius: 6px;
							box-shadow: 0 2px 6px rgba(255, 0, 0, 0.15);
						}

						.warning-icon {
							color: #ff3333;
							margin-right: 12px;
							display: flex;
							flex-shrink: 0;
						}

						.warning-message {
							font-weight: 500;
							color: #cc0000;
							font-size: 14px;
							line-height: 1.5;
						}
						
						/* 태블릿 크기 */
						@media (max-width: 992px) {
							.treatment-plan-container {
								flex-direction: column;
							}
							
							.treatment-plan-panel {
								width: 100%;
								min-width: 100%;
							}
							
							.consultation-panel {
								width: 100%;
								min-width: 100%;
							}
							
							.header-title {
								font-size: 17px;
							}
							
							.header-subtitle {
								font-size: 13px;
							}
							
							.tooth-image-container {
								width: 150px !important;
								min-width: 150px !important;
							}
							
							.treatment-item-name {
								font-size: 14px;
							}
							
							.treatment-dropdown {
								max-width: 100%;
							}
						}
						
						/* 모바일 크기 */
						@media (max-width: 576px) {
							.treatment-plan-panel, .consultation-panel {
								margin: 10px 5px !important;
							}
							
							.header-title {
								font-size: 16px;
							}
							
							.header-subtitle {
								font-size: 12px;
							}

							.tooth-number-warning {
								padding: 10px;
								margin: 0 2px 10px;
							}

							.warning-message {
								font-size: 13px;
							}
						}
						
						.popup-tooth-content {
							padding: 10px;
							border: 1px solid #ccc;
							border-radius: 8px;
							background-color: #ffffff;
							box-shadow: 0 4px 8px rgba(0,0,0,0.1);
						}
						.k-list-item.k-disabled {
							display: none !important;
						}
						.tooth-image-container {
							transition: all 0.2s ease;
							border-radius: 8px;
						}
						.tooth-image-container:hover {
							box-shadow: 0 4px 8px rgba(0,0,0,0.1);
						}
						.header-title-container {
							display: flex;
							align-items: center;
							height: 100%;
						}
						.header-title {
							font-weight: 600;
							color: #333;
							margin: 0;
							font-size: 18px;
							letter-spacing: -0.01em;
						}
						.header-divider {
							width: 1px;
							height: 24px;
							background-color: #ddd;
							margin: 0 12px;
						}
						.header-subtitle {
							color: #666;
							font-size: 14px;
							font-weight: 400;
						}
						.panel-header {
							border-bottom: none;
						}
						.consultation-check-items {
							padding: 8px 5px;
							margin-bottom: 10px;
							background-color: #f9f9fb;
							border-radius: 8px;
						}
						.consultation-check-item {
							margin: 5px 10px;
							display: flex;
							align-items: center;
							background-color: white;
							padding: 6px 10px;
							border-radius: 6px;
							box-shadow: 0 1px 3px rgba(0,0,0,0.05);
							border: 1px solid #eaeaea;
						}
						.consultation-boilerplate {
							padding: 5px;
						}
						.modern-checkbox {
							font-size: 15px;
						}
						.consultation-warning {
							margin: 10px 3px 2px;
							color: #ff5252;
							font-size: 13px;
							font-style: normal;
							padding-left: 10px;
							border-left: 2px solid #ff5252;
							line-height: 1.5;
						}
						.treatment-warning {
							margin: 8px 3px 2px;
							color: #ff5252;
							font-size: 13px;
							font-style: normal;
							padding-left: 10px;
							border-left: 2px solid #ff5252;
							line-height: 1.5;
						}
						.treatment-info {
							margin: 8px 3px 5px;
							color: #666;
							font-size: 13px;
							padding-left: 10px;
							border-left: 2px solid #0073FF;
							line-height: 1.5;
						}
						.badge-example {
							display: inline-block;
							font-size: 10px;
							padding: 1px 6px;
							background-color: #777;
							color: white;
							border-radius: 10px;
							margin: 0 2px;
						}
						.message-notices {
							margin-top: 10px;
							background-color: #f9f9fb;
							padding: 10px;
							border-radius: 8px;
							box-shadow: 0 1px 3px rgba(0,0,0,0.03);
						}
						.treatment-dropdown-container {
							padding: 10px 5px 8px;
							background-color: #f8f9fa;
							border-radius: 8px;
							margin-bottom: 10px;
							box-shadow: inset 0 0 0 1px rgba(0,0,0,0.05);
						}
						.treatment-dropdown {
							height: 40px;
							font-size: 14px;
						}
						.treatment-item-list {
							display: flex;
							flex-direction: column;
							gap: 5px;
							padding: 0;
							margin: 0;
						}
						.treatment-row {
							transition: all 0.2s ease;
							padding: 1px 0;
						}
						.treatment-row:hover {
							background-color: #f8f9fa;
							border-radius: 8px;
						}
						.treatment-item {
							margin-left: 12px;
							display: flex;
							justify-content: space-between;
							align-items: center;
							flex-grow: 1;
							transition: all 0.2s ease;
							padding: 0 16px;
						}
						.treatment-item:hover {
							box-shadow: 0 2px 5px rgba(0,0,0,0.1);
						}
						.treatment-item-name {
							font-size: 15px;
							flex: 1;
							min-width: 0;
							white-space: nowrap;
							overflow: hidden;
							text-overflow: ellipsis;
							padding-right: 10px;
						}
						.item-count-container {
							display: flex;
							align-items: center;
							gap: 6px;
							flex-shrink: 0;
						}
						.treatment-item-count {
							font-weight: bold;
							color: #0073FF;
						}
						.default-item-count {
							color: #555;
							font-weight: 600;
						}
						.default-item-name {
							font-weight: 500;
							color: #333;
						}
						.default-item-badge {
							font-size: 10px;
							padding: 1px 6px;
							background-color: #777;
							color: white;
							border-radius: 10px;
							display: inline-block;
						}
						.delete-button-container {
							display: flex;
							align-items: center;
							justify-content: center;
							margin-left: 4px;
						}
						.delete-button {
							opacity: 0.6;
							transition: all 0.2s ease;
						}
						.delete-button:hover {
							opacity: 1;
						}
						.treatment-item-default {
							border-left: 3px solid #777 !important;
						}
						.treatment-item-custom {
							border-left: 3px solid #0073FF !important;
						}
						.add-button-container {
							display: flex;
							align-items: center;
							justify-content: center;
							margin-left: 4px;
						}
						.add-button {
							opacity: 0.7;
							transition: all 0.2s ease;
						}
						.add-button:hover {
							opacity: 1;
							background-color: rgba(0, 115, 255, 0.1);
						}
					`}
				</style>
		</div>

	)
});
