/**
 * Checkup3Common
 *-------------------------------------------------------------------------------------------

 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { Button, ButtonGroup } from '@progress/kendo-react-buttons';
import { plusIcon,minusIcon } from '@progress/kendo-svg-icons';
import { MessageDialog } from 'components/common/MessageDialog';

import { DRAW_INFO_ITEMS, tooth_item } from 'data/defineDatas';



/* 치아 위치 선택 판넬 (치아 Part = 11~48 )*/
export const ToothSelectPanel = (props) => {
	const {selItem, data, onSave, onClose} = props;
	const [dataList, setDataList] = React.useState([]);
	const [msg, setMsg] = React.useState({visible:false});


	React.useEffect(() => {
		setDataList(data);
	}, [data]);



	// 치아 번호를 그룹별로 분류
	const groupedTeeth = React.useMemo(() => {
		const groups = {
			'1': [], // 상단 우측 (18-11)
			'2': [], // 상단 좌측 (21-28)
			'3': [], // 하단 좌측 (31-38)
			'4': [], // 하단 우측 (48-41)
			'5': [], // 유치 상악 우측 (55-51)
			'6': [], // 유치 상악 좌측 (61-65)
			'7': [], // 유치 하악 좌측 (71-75)
			'8': []  // 유치 하악 우측 (85-81)
		};

		// 각 그룹에 해당하는 치아 번호 할당
		tooth_item.forEach(item => {
			const group = String(item.number).charAt(0);
			if (group >= '1' && group <= '8') {
				groups[group].push(item);
			}
		});

		// 각 그룹 정렬
		groups['1'].sort((a, b) => b.number - a.number); // 18-11 순서
		groups['2'].sort((a, b) => a.number - b.number); // 21-28 순서
		groups['3'].sort((a, b) => a.number - b.number); // 31-38 순서
		groups['4'].sort((a, b) => b.number - a.number); // 48-41 순서
		groups['5'].sort((a, b) => b.number - a.number); // 55-51 순서
		groups['6'].sort((a, b) => a.number - b.number); // 61-65 순서
		groups['7'].sort((a, b) => a.number - b.number); // 71-75 순서
		groups['8'].sort((a, b) => b.number - a.number); // 85-81 순서

		return groups;
	}, []);

	// 선택된 치아 번호 확인
	const isSelected = (number) => {
		return dataList?.some(item => item.part === number);
	};

	// 선택된 치아 버튼 스타일 설정
	const getButtonStyle = (isSelected) => {
		return {
			width: '30px',
			padding: '5px',
			fontWeight: isSelected ? '700' : '400',
      backgroundColor: isSelected ? '#0066cc' : undefined,
      color: isSelected ? '#ffffff' : undefined,
      boxShadow: isSelected ? '0 2px 4px rgba(0, 102, 204, 0.3)' : undefined,
			border: isSelected ? '1px solid #0055aa' : undefined,
			transition: 'all 0.2s ease'
		};
	};

	const handleSave = () => {
		if(dataList.filter(item => item.part === null).length > 0) {
			setMsg({visible: true,title:"위치 미지정",msg:"위치 미지정 치아가 있습니다."});
			return;
		}

		onSave?.(dataList);
		onClose?.();
	}

	/* 아이템수에 대한 검증 */
	const itemCountValid = () => {
		if(dataList.length === dataList.filter(item => item.part).length ) {
			setMsg({visible: true,title:"추가불가",msg:"위치지정 갯수가 총 갯수와 같습니다. 항목을 추가하세요."});
			return false;
		}
		if(dataList.filter(item => item.part).length  === 32 ) {
			setMsg({visible: true,title:"추가불가",msg:"최대 치아수를 넘어갑니다.32개까지만 추가 가능합니다."});
			return false;
		}
		return true;
	}

	/* 치아 번호 클릭 */
	const handleClick = (number, isSelected) => {	

		// 현재 선택된 치아들의 번호 범위 확인
		const existingTeeth = dataList.filter(item => item.part !== null).map(item => item.part);
		const isExistingPermanent = existingTeeth.some(part => part >= 11 && part <= 48);
		const isExistingBaby = existingTeeth.some(part => part >= 51 && part <= 85);
		const isNewPermanent = number >= 11 && number <= 48;
		const isNewBaby = number >= 51 && number <= 85;

		if (isSelected) {
			/* 선택 취소: 해당 part를 가진 아이템 삭제 */
			if(DRAW_INFO_ITEMS.includes(selItem?.ai_key)) {
					// AI검진 항목 - 선택 취소: 해당 번호를 가진 아이템의 part를 null로 설정
					setDataList(prevList => 
						prevList.map(item => 
							item.part === number ? { ...item, part: null } : item
						)
					);			
			} else {
				//일반 항목의 경우 
				const newDataList = dataList.filter(item => item.part !== number);
				setDataList(newDataList);
			}
					

		} else {

			/* 영구치와 유치 동시 선택 방지 */
			if ((isExistingPermanent && isNewBaby) || (isExistingBaby && isNewPermanent)) {
				// 상악/하악 구분
				const isNewUpper = (number >= 11 && number <= 28) || (number >= 51 && number <= 65);
				const isNewLower = (number >= 31 && number <= 48) || (number >= 71 && number <= 85);

				// 좌/우 구분
				const isNewLeft = (number >= 11 && number <= 18) || (number >= 31 && number <= 38) || 
								(number >= 51 && number <= 55) || (number >= 71 && number <= 75);
				const isNewRight = (number >= 21 && number <= 28) || (number >= 41 && number <= 48) || 
								(number >= 61 && number <= 65) || (number >= 81 && number <= 85);

				// 1의 자리 수가 같은 경우 체크
				const newOnesDigit = number % 10;
				const hasSameOnesDigit = existingTeeth.some(part => {
					// 상악/하악 구분
					const isExistingUpper = (part >= 11 && part <= 28) || (part >= 51 && part <= 65);
					const isExistingLower = (part >= 31 && part <= 48) || (part >= 71 && part <= 85);

					// 좌/우 구분
					const isExistingLeft = (part >= 11 && part <= 18) || (part >= 31 && part <= 38) || 
										(part >= 51 && part <= 55) || (part >= 71 && part <= 75);
					const isExistingRight = (part >= 21 && part <= 28) || (part >= 41 && part <= 48) || 
										(part >= 61 && part <= 65) || (part >= 81 && part <= 85);

					// 상악끼리 또는 하악끼리만 비교
					if (isNewUpper && isExistingUpper) {
						// 상악 영구치와 유치 비교
						const isNewPermanentUpper = number >= 11 && number <= 28;
						const isExistingPermanentUpper = part >= 11 && part <= 28;
						
						// 영구치와 유치가 다른 경우에만 1의 자리 수 비교
						if (isNewPermanentUpper !== isExistingPermanentUpper) {
							// 같은 좌/우에서만 비교
							if ((isNewLeft && isExistingLeft) || (isNewRight && isExistingRight)) {
								return part % 10 === newOnesDigit;
							}
						}
					} else if (isNewLower && isExistingLower) {
						// 하악 영구치와 유치 비교
						const isNewPermanentLower = number >= 31 && number <= 48;
						const isExistingPermanentLower = part >= 31 && part <= 48;
						
						// 영구치와 유치가 다른 경우에만 1의 자리 수 비교
						if (isNewPermanentLower !== isExistingPermanentLower) {
							// 같은 좌/우에서만 비교
							if ((isNewLeft && isExistingLeft) || (isNewRight && isExistingRight)) {
								// 유치 하악의 경우 1의 자리 수 변환 (71-75, 81-85 -> 1-5)
								let newDigit = newOnesDigit;
								let existingDigit = part % 10;

								if (number >= 71) {
									newDigit = number >= 81 ? number - 80 : number - 70;
								}
								if (part >= 71) {
									existingDigit = part >= 81 ? part - 80 : part - 70;
								}
								
								return newDigit === existingDigit;
							}
						}
					}
					return false;
				});
				
				if (hasSameOnesDigit) {
					setMsg({
						visible: true,
						title: "선택 불가",
						msg: "같은 악(상악/하악)의 같은 방향(좌/우)에서 영구치와 유치의 같은 위치는 동시에 선택할 수 없습니다."
					});
					return;
				}
			}

			if(DRAW_INFO_ITEMS.includes(selItem?.ai_key)) {
				/* 선택:   */
				if(!itemCountValid()) {
					return;
				}

				//AI검진 항목의 경우- 선택: dataList에 추가
				setDataList(prevList => {
					const firstNullIndex = prevList.findIndex(item => !item.part);
					if (firstNullIndex === -1) return prevList;

					return prevList.map((item, index) => 
						index === firstNullIndex ? { ...item, part: number } : item
					);
				});

			} else {
				//일반 항목의 경우 
				const newItem = {
					ai_key: selItem?.ai_key??null, 
					code: selItem?.code, 
					name: selItem?.name, 
					type: selItem?.type, 
					part: number
				};
				setDataList([...dataList, newItem]);
			}
			
		}			
	};

	/* 모두 지우기 버튼 클릭 */
	const handleClearAll = () => {
		if(DRAW_INFO_ITEMS.includes(selItem?.ai_key)) {
			// AI검진 항목의 경우 - 모든 항목의 part를 null로 설정
			setDataList(prevList => 
				prevList.map(item => ({ ...item, part: null }))
			);
		} else {
			// 일반 항목의 경우 - 모든 항목 삭제
			setDataList([]);
		}
	};

	return (
		<div style={{ padding: '10px'}}>
			<MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
			{/* 데이터 번호 지정 현황 */}
			<div className='pb-3'>
				{ (!DRAW_INFO_ITEMS.includes(selItem?.ai_key)) ? (
					<span className='font-weight-bold'>{`검진갯수 ${dataList.length}개 / 위치지정 ${dataList.filter(item => item.part).length}개`}</span>
					) : (
						<div className='d-flex flex-row justify-content-between'>
							<span className='font-weight-bold'>{`검진갯수 ${dataList.length}개`}</span>
							<span className='font-weight-bold text-danger'>
							{`위치지정 ${dataList.filter(item => item.part>0).length}개`}
							</span>
						</div>
					)
				}
			</div>

			{/* 치아 선택 버튼 그룹 */}
			<div style={{backgroundColor: 'white', padding: '10px'}}>
				{/* 영구치 상단 영역 */}
				<div style={{ marginBottom: '10px' }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
						<div style={{ width: '80px', textAlign: 'right', fontSize: '12px' }}>
							성인치 상악
						</div>
						<div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flex: 1 }}>
							{/* 상단 우측 (18-11) */}
							<ButtonGroup style={{backgroundColor: 'white'}}>
								{groupedTeeth['1'].map((tooth) => (
									<Button 
										togglable={true}
										key={tooth.name}
										selected={isSelected(tooth.number)}
										style={getButtonStyle(isSelected(tooth.number))}
										onClick={(e)=> handleClick(tooth.number,isSelected(tooth.number))}
									>
										{tooth.name}
									</Button>
								))}
							</ButtonGroup>
							{/* 상단 좌측 (21-28) */}
							<ButtonGroup>
								{groupedTeeth['2'].map((tooth) => (
									<Button 
										togglable={true}
										selected={isSelected(tooth.number)}
										key={tooth.name}
										style={getButtonStyle(isSelected(tooth.number))}
										onClick={(e)=> handleClick(tooth.number,isSelected(tooth.number))}
									>
										{tooth.name}
									</Button>
								))}
							</ButtonGroup>
						</div>
					</div>
				</div>

				{/* 유치 상단 영역 */}
				<div style={{ marginBottom: '10px' }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
						<div style={{ width: '80px', textAlign: 'right', fontSize: '12px' }}>
							유치 상악
						</div>
						<div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flex: 1 }}>
							{/* 유치 상악 우측 (55-51) */}
							<ButtonGroup>
								{groupedTeeth['5'].map((tooth) => (
									<Button 
										togglable={true}
										selected={isSelected(tooth.number)}
										key={tooth.name}
										style={getButtonStyle(isSelected(tooth.number))}
										onClick={(e)=> handleClick(tooth.number,isSelected(tooth.number))}
									>
										{tooth.name}
									</Button>
								))}
							</ButtonGroup>
							{/* 유치 상악 좌측 (61-65) */}
							<ButtonGroup>
								{groupedTeeth['6'].map((tooth) => (
									<Button 
										togglable={true}
										selected={isSelected(tooth.number)}
										key={tooth.name}
										style={getButtonStyle(isSelected(tooth.number))}
										onClick={(e)=> handleClick(tooth.number,isSelected(tooth.number))}
									>
										{tooth.name}
									</Button>
								))}
							</ButtonGroup>
						</div>
					</div>
				</div>

				{/* 유치 하단 영역 */}
				<div style={{ marginBottom: '10px' }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
						<div style={{ width: '80px', textAlign: 'right', fontSize: '12px' }}>
							유치 하악
						</div>
						<div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flex: 1 }}>
							{/* 유치 하악 우측 (85-81) */}
							<ButtonGroup>
								{groupedTeeth['8'].map((tooth) => (
									<Button 
										togglable={true}
										selected={isSelected(tooth.number)}
										key={tooth.name}
										style={getButtonStyle(isSelected(tooth.number))}
										onClick={(e)=> handleClick(tooth.number,isSelected(tooth.number))}
									>
										{tooth.name}
									</Button>
								))}
							</ButtonGroup>
							{/* 유치 하악 좌측 (71-75) */}
							<ButtonGroup>
								{groupedTeeth['7'].map((tooth) => (
									<Button 
										togglable={true}
										selected={isSelected(tooth.number)}
										key={tooth.name}
										style={getButtonStyle(isSelected(tooth.number))}
										onClick={(e)=> handleClick(tooth.number,isSelected(tooth.number))}
									>
										{tooth.name}
									</Button>
								))}
							</ButtonGroup>
						</div>
					</div>
				</div>

				{/* 영구치 하단 영역 */}
				<div>
					<div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
						<div style={{ width: '80px', textAlign: 'right', fontSize: '12px' }}>
							성인치 하악
						</div>
						<div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flex: 1 }}>
							{/* 하단 우측 (48-41) */}
							<ButtonGroup>
								{groupedTeeth['4'].map((tooth) => (
									<Button
										togglable={true} 
										selected={isSelected(tooth.number)}
										key={tooth.name}
										style={getButtonStyle(isSelected(tooth.number))}
										onClick={(e)=> handleClick(tooth.number,isSelected(tooth.number))}
									>
										{tooth.name}
									</Button>
								))}
							</ButtonGroup>
							{/* 하단 좌측 (31-38) */}
							<ButtonGroup>
								{groupedTeeth['3'].map((tooth) => (
									<Button 
										togglable={true}
										selected={isSelected(tooth.number)}
										key={tooth.name}
										style={getButtonStyle(isSelected(tooth.number))}
										onClick={(e)=> handleClick(tooth.number,isSelected(tooth.number))}
									>
										{tooth.name}
									</Button>
								))}
							</ButtonGroup>
						</div>
					</div>
				</div>
			</div>

			{/* 처리 버튼 */}
			<div className='pt-3 d-flex justify-content-end'>
				<Button 
					themeColor={'error'} 
					fillMode={'flat'} 
					className='mr-2' 
					onClick={handleClearAll}
					disabled={dataList.filter(item => item.part).length === 0}
				>
					모두지우기
				</Button>
				<Button className='mr-2' themeColor={'primary'} onClick={handleSave}>저장</Button>
				<Button themeColor={'base'} onClick={() => {onClose?.()}}>닫기</Button>
			</div>
			
		</div>
	);
}

/* 치아 상하악 선택 판넬 (상악 part = 1, 하악 part = 2) */
export const ToothTopBottomSelectPanel = (props) => {
	const {selItem, data, onSave, onClose} = props;
	const [dataList, setDataList] = React.useState([]);
	const [msg, setMsg] = React.useState({visible:false});

	React.useEffect(() => {
		setDataList(data);
	}, [data]);

	// 선택된 영역 확인
	const isSelected = (part) => {
		return dataList?.some(item => item.part === part);
	};

	const handleSave = () => {
		onSave?.(dataList);
		onClose?.();
	}

	/* 영역 선택 클릭 */
	const handleClick = (part, isSelected) => {	
		if (isSelected) {
			// 선택 취소: 해당 part를 가진 아이템 삭제
			const newDataList = dataList.filter(item => item.part !== part);
			setDataList(newDataList);
		} else {
			// 선택: dataList에 추가
			const newItem = {
				ai_key: selItem?.ai_key??null, 
				code: selItem?.code, 
				name: selItem?.name, 
				type: selItem?.type, 
				part: part
			};
			setDataList([...dataList, newItem]);
		}	

	};

	return (
		<div style={{ padding: '10px'}}>
			<MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
			{/* 데이터 번호 지정 현황 */}
			<div className='pb-3 d-flex justify-content-start align-items-center'>
					<span className='font-weight-bold'>{` 악단위 총 ${dataList.length}개`}</span>
			</div>

			{/* 상하악 선택 버튼 그룹 */}
			<div style={{backgroundColor: 'white', padding: '10px'}}>
				{/* 상단 영역 */}
				<div style={{ marginBottom: '10px' }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
						<div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flex: 1 }}>
							{/* 상단 */}							
							<Button 
								togglable={true}
								key={1}
								selected={isSelected(1)}
								style={{ 
									width: '200px',
									padding: '5px',
								}}
								onClick={(e)=> handleClick(1,isSelected(1))}
							>
								상악
							</Button>
							
						</div>
					</div>
				</div>

			{/* 하악 영역 */}
			<div style={{ marginBottom: '10px' }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
						<div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flex: 1 }}>
							{/* 하단 */}							
							<Button 
								togglable={true}
								key={2}
								selected={isSelected(2)}
								style={{ 
									width: '200px',
									padding: '5px',
								}}
								onClick={(e)=> handleClick(2,isSelected(2))}
							>
								하악
							</Button>
							
						</div>
					</div>
				</div>
			</div>

			{/* 처리 버튼 */}
			<div className='pt-3 d-flex justify-content-end'>
				<Button className='mr-2' themeColor={'primary'} onClick={handleSave}> 저장</Button>
				<Button themeColor={'base'} onClick={() => {onClose?.()}}>닫기</Button>
			</div>
		</div>
	);
}

/* 치아 전악 선택 판넬 (전악 part = 0) */
export const ToothTotalSelectPanel = (props) => {
	const {selItem, data, onSave, onClose} = props;
	const [dataList, setDataList] = React.useState([]);
	const [msg, setMsg] = React.useState({visible:false});

	React.useEffect(() => {
		setDataList(data);
	}, [data]);

	// 선택된 영역 확인
	const isSelected = (part) => {
		return dataList?.some(item => item.part === part);
	};

	const handleSave = () => {
		onSave?.(dataList);
		onClose?.();
	}

	/* 영역 선택 클릭 */
	const handleClick = (part, isSelected) => {	
		if (isSelected) {
			// 선택 취소: 해당 part를 가진 아이템 삭제
			const newDataList = dataList.filter(item => item.part !== part);
			setDataList(newDataList);
		} else {
			// 선택: dataList에 추가
			const newItem = {
				ai_key: selItem?.ai_key??null, 
				code: selItem?.code, 
				name: selItem?.name, 
				type: selItem?.type, 
				part: part
			};
			setDataList([...dataList, newItem]);
		}	
	};

	return (
		<div style={{ padding: '10px'}}>
			<MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
			{/* 데이터 번호 지정 현황 */}
			<div className='pb-3 d-flex justify-content-start align-items-center'>
				전악<span className='font-weight-bold'>{`전악 단위 총 ${dataList.length}개`}</span>
			</div>
	
			<div style={{backgroundColor: 'white', padding: '10px'}}>
				{/* 전체 영역 */}
				<div style={{ marginBottom: '10px' }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
						<div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flex: 1 }}>

							<Button 
								togglable={true}
								key={0}
								selected={isSelected(0)}
								style={{ 
									width: '200px',
									padding: '5px',
								}}
								onClick={(e)=> handleClick(0,isSelected(0))}
							>
								전악
							</Button>
							
						</div>
					</div>
				</div>
			</div>

			{/* 처리 버튼 */}
			<div className='pt-3 d-flex justify-content-end'>
				<Button className='mr-2' themeColor={'primary'} onClick={handleSave}> 저장</Button>
				<Button themeColor={'base'} onClick={() => {onClose?.()}}>닫기</Button>
			</div>
		</div>
	);
}


/* 치아 악단위 이미지 */
export const TopBottomAreaImage = (props) => {
	const {selItem, datas} = props;
	
	// 텍스트 색상 결정 함수
	const getTextColor = (part) => {
		const item = datas.find(item => item.part === part);
		if (item && item.select === 0) return '#a0a0a0';
		return '#0066cc'; // select가 1이거나 undefined인 경우 진한 파란색으로 변경
	};
	
	// 영역 스타일 결정 함수
	const getAreaStyle = (part) => {
		const item = datas.find(item => item.part === part);
		const isSelected = item && item.select !== 0; // select가 0이 아니면 선택된 것으로 간주
		const hasInsurance = item && item.option_name && !item.option_name.includes('비보험') && item.option_name.includes('보험');
		
		// 배경색 결정: 보험 옵션이면 노란색, 일반이면 파란색
		let backgroundColor = 'transparent';
		if (isSelected) {
			backgroundColor = hasInsurance 
				? 'rgba(255, 235, 59, 0.6)'  // 노란색 (보험)
				: 'rgba(230, 240, 255, 0.5)'; // 파란색 (일반)
		}
		
		return {
			flex: 1,
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			fontSize: isSelected ? '16px' : '14px',
			fontWeight: isSelected ? '700' : '500',
			color: getTextColor(part),
			backgroundColor: backgroundColor,
			textShadow: isSelected ? '0 0 1px rgba(0, 102, 204, 0.3)' : 'none',
		};
	};
	
	return (
		<div className="tooth-image" style={{
			width: '100%', 
			height: '100%', 
			padding: '4px',
			position: 'relative',
			display: 'flex',
			flexDirection: 'column',
			backgroundColor: '#ffffff',
			borderRadius: '8px'
		}}>
			{/* 상악 영역 */}
			<div style={{
				flex: 1,
				display: 'flex',
				borderBottom: '1px solid rgba(0,0,0,0.15)'
			}}>
				{
					//datas에 part가 1인 아이템이 있으며 상악으로 표시
					datas.some(item => item.part === 1) && (
						<div style={getAreaStyle(1)}>
							상악
						</div>
					)
				}
			</div>
			{/* 하단 영역 */}
			<div style={{
				flex: 1,
				display: 'flex'
			}}>
				{
					//datas에 part가 2인 아이템이 있으며 하악으로 표시
					datas.some(item => item.part === 2) && (
						<div style={getAreaStyle(2)}>
							하악
						</div>
					)
				}
			</div>

		</div>
	);
}

/* 치아 전체 단위 이미지 */
export const TotalAreaImage = (props) => {
	const {selItem, datas} = props;
	
	// 텍스트 색상 결정 함수
	const getTextColor = (part) => {
		const item = datas.find(item => item.part === part);
		if (item && item.select === 0) return '#a0a0a0';
		return '#0066cc'; // select가 1이거나 undefined인 경우 진한 파란색으로 변경
	};
	
	// 영역 스타일 결정 함수
	const getAreaStyle = (part) => {
		const item = datas.find(item => item.part === part);
		const isSelected = item && item.select !== 0; // select가 0이 아니면 선택된 것으로 간주
		const hasInsurance = item && item.option_name && !item.option_name.includes('비보험') && item.option_name.includes('보험');
		
		// 배경색 결정: 보험 옵션이면 노란색, 일반이면 파란색
		let backgroundColor = 'transparent';
		if (isSelected) {
			backgroundColor = hasInsurance 
				? 'rgba(255, 235, 59, 0.6)'  // 노란색 (보험)
				: 'rgba(230, 240, 255, 0.5)'; // 파란색 (일반)
		}
		
		return {
			flex: 1,
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			fontSize: isSelected ? '18px' : '16px',
			fontWeight: isSelected ? '700' : '500',
			color: getTextColor(part),
			backgroundColor: backgroundColor,
			textShadow: isSelected ? '0 0 1px rgba(0, 102, 204, 0.3)' : 'none',
		};
	};
	
	return (
		<div className="tooth-image" style={{
			width: '100%', 
			height: '100%', 
			padding: '4px',
			position: 'relative',
			display: 'flex',
			flexDirection: 'column',
			backgroundColor: '#ffffff',
			borderRadius: '8px'
		}}>
			{
				//datas에 part가 0인 아이템이 있으며 전악 으로 표시
				datas.some(item => item.part === 0) && (
					<div style={getAreaStyle(0)}>
						전악
					</div>
				)
			}

		</div>
	);
}

/* 치아단위 위치 이미지 */
export const ToothImage = (props) => {
	const {selItem, datas} = props;


	// 치아 번호 정렬 (1x ~ 4x 순서로)
	const sortedData = React.useMemo(() => {
		if(!datas) return [];
		return datas.sort((a, b) => a.part - b.part);
	}, [datas]);

	// part가 0인 항목이 있는지 확인
	const hasTotalArea = React.useMemo(() => {
		return datas && datas.some(item => item.part === 0);
	}, [datas]);

	// 치아 번호를 그룹별로 분류하고 이름으로 변환
	const groupedTeeth = React.useMemo(() => {
		const groups = {
			'1': Array(13).fill(''), // 상단 우측 (영구치 8개 + 유치 5개)
			'2': Array(13).fill(''), // 상단 좌측 (영구치 8개 + 유치 5개)
			'3': Array(13).fill(''), // 하단 좌측 (영구치 8개 + 유치 5개)
			'4': Array(13).fill('')  // 하단 우측 (영구치 8개 + 유치 5개)
		};

		// 각 위치에 대한 select 값을 저장하는 객체
		const selectStatus = {};

		sortedData.forEach(item => {
			const partNum = Number(item.part);
			const position = Number(String(partNum).charAt(1)) - 1;
			
			// select 상태와 보험 여부 저장
			const hasInsurance = item.option_name && !item.option_name.includes('비보험') && item.option_name.includes('보험');
			selectStatus[partNum] = { select: item.select, hasInsurance: hasInsurance };
			
			// 유치 번호 변환 (50~80번대)
			if (partNum >= 51 && partNum <= 55) {
				// 상단 우측 유치 (중앙에서 바깥쪽으로)
				const toothLetter = String.fromCharCode(97 + position);
				groups['1'][12 - position] = { name: toothLetter, select: item.select, hasInsurance: hasInsurance };
			} else if (partNum >= 61 && partNum <= 65) {
				// 상단 좌측 유치 (중앙에서 바깥쪽으로)
				const toothLetter = String.fromCharCode(97 + position);
				groups['2'][12 - position] = { name: toothLetter, select: item.select, hasInsurance: hasInsurance };
			} else if (partNum >= 71 && partNum <= 75) {
				// 하단 좌측 유치 (중앙에서 바깥쪽으로)
				const toothLetter = String.fromCharCode(97 + position);
				groups['3'][12 - position] = { name: toothLetter, select: item.select, hasInsurance: hasInsurance };
			} else if (partNum >= 81 && partNum <= 85) {
				// 하단 우측 유치 (중앙에서 바깥쪽으로)
				const toothLetter = String.fromCharCode(97 + position);
				groups['4'][12 - position] = { name: toothLetter, select: item.select, hasInsurance: hasInsurance };
			} else {
				const group = String(partNum).charAt(0);
				if (group >= '1' && group <= '4') {
					const toothInfo = tooth_item.find(t => t.number === partNum);
					if (toothInfo) {
						// 성인치도 중앙에서 바깥쪽으로 표시되도록 수정
						groups[group][12 - position] = { name: toothInfo.name, select: item.select, hasInsurance: hasInsurance };
					}
				}
			}
		});

		return groups;
	}, [sortedData]);

	// 텍스트 색상 결정 함수
	const getTextColor = (select) => {
		if (select === 0) return '#a0a0a0';
		return '#0066cc'; // select가 1이거나 undefined인 경우 진한 파란색으로 변경
	};

	// 텍스트 스타일 결정 함수
	const getTextStyle = (tooth) => {
		if (!tooth || !tooth.name) {
			return {
				flex: 1,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				fontSize: '12px',
				color: 'transparent'
			};
		}

		const isSelected = tooth.select !== 0; // select가 0이 아니면 선택된 것으로 간주
		const hasInsurance = tooth.hasInsurance;

		// 배경색 결정: 보험 옵션이면 노란색, 일반이면 파란색
		let backgroundColor = 'transparent';
		if (isSelected) {
			backgroundColor = hasInsurance 
				? 'rgba(255, 235, 59, 0.6)'  // 노란색 (보험)
				: 'rgba(230, 240, 255, 0.5)'; // 파란색 (일반)
		}

		return {
			flex: 1,
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			fontSize: isSelected ? '14px' : '12px',
			fontWeight: isSelected ? '700' : '400',
			color: getTextColor(tooth.select),
			textShadow: isSelected ? '0 0 1px rgba(0, 102, 204, 0.3)' : 'none',
			backgroundColor: backgroundColor,
			borderRadius: '4px',
			padding: '2px'
		};
	};

	return (
		<div className="tooth-image" style={{
			width: '100%', 
			height: '100%', 
			padding: '4px',
			position: 'relative',
			display: 'flex',
			flexDirection: 'column',
			backgroundColor: '#ffffff',
			borderRadius: '8px',
			border: hasTotalArea ? '2px solid rgba(255,0,0,0.8)' : 'none'
		}}>
			{/* 상단 영역 */}
			<div style={{
				flex: 1,
				display: 'flex',
				borderBottom: '1px solid rgba(0,0,0,0.1)'
			}}>
				{/* 상단 좌측 */}
				<div style={{
					flex: 1,
					borderRight: '1px solid rgba(0,0,0,0.1)',
					position: 'relative',
					display: 'flex',
					flexDirection: 'row'
				}}>
					{groupedTeeth['1'].map((tooth, index) => (
						<div key={index} style={getTextStyle(tooth)}>
							{tooth ? tooth.name : ''}
						</div>
					))}
				</div>
				{/* 상단 우측 */}
				<div style={{
					flex: 1,
					position: 'relative',
					display: 'flex',
					flexDirection: 'row'
				}}>
					{groupedTeeth['2'].map((tooth, index) => (
						<div key={index} style={getTextStyle(tooth)}>
							{tooth ? tooth.name : ''}
						</div>
					)).reverse()}
				</div>
			</div>

			{/* 하단 영역 */}
			<div style={{
				flex: 1,
				display: 'flex'
			}}>
				{/* 하단 좌측 */}
				<div style={{
					flex: 1,
					borderRight: '1px solid rgba(0,0,0,0.1)',
					position: 'relative',
					display: 'flex',
					flexDirection: 'row'
				}}>
					{groupedTeeth['4'].map((tooth, index) => (
						<div key={index} style={getTextStyle(tooth)}>
							{tooth ? tooth.name : ''}
						</div>
					))}
				</div>
				{/* 하단 우측 */}
				<div style={{
					flex: 1,
					position: 'relative',
					display: 'flex',
					flexDirection: 'row'
				}}>
					{groupedTeeth['3'].map((tooth, index) => (
						<div key={index} style={getTextStyle(tooth)}>
							{tooth ? tooth.name : ''}
						</div>
					)).reverse()}
				</div>
			</div>
		</div>
	);
}


