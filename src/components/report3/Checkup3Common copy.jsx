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
		console.log("입력",selItem, data);
		setDataList(data);
	}, [data]);

	console.log("dataList", dataList);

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

	/* 추가 버튼 클릭 */
	const handleAdd = () => {
		console.log("handleAdd", selItem);
		if(dataList.length === 32 ) {
			setMsg({visible: true,title:"추가불가",msg:"최대 치아수를 넘어갑니다.32개까지만 추가 가능합니다."});
			return;
		}
		//빈항목 추가
		const newItem = {ai_key: selItem?.ai_key??null, code: selItem?.code, name: selItem?.name, part: null};
		console.log("newItem", newItem);
		setDataList([...dataList, newItem]);
	}
	/* 삭제 버튼 클릭 */
	const handleDelete = () => {
		if(dataList.length > 0 ) {

			if(dataList.filter(item => item.part === null).length === 0) {
				setMsg({visible: true,title:"삭제불가",msg:"위치지정이 되지 않은 항목만 삭제 가능합니다."});
				return
			}

			//part가 null인 아이템 삭제
			const newDataList = dataList.filter(item => item.part !== null);
			console.log("newDataList", newDataList);
			setDataList(newDataList);
		}
	}

	/* 치아 번호 클릭 */
	const handleClick = (number, isSelected) => {	
		console.log("handleClick", number, isSelected, selItem);
	
		if (isSelected) {
			// 선택 취소: 해당 번호를 가진 아이템의 part를 null로 설정
			setDataList(prevList => 
				prevList.map(item => 
					item.part === number ? { ...item, part: null } : item
				)
			);
		} else {
			// 선택: part가 null인 첫 번째 아이템에 번호 할당
			if(!itemCountValid()) {
				return;
			}

			// 현재 선택된 치아들의 번호 범위 확인
			const existingTeeth = dataList.filter(item => item.part !== null).map(item => item.part);
			const isExistingPermanent = existingTeeth.some(part => part >= 11 && part <= 48);
			const isExistingBaby = existingTeeth.some(part => part >= 51 && part <= 85);
			const isNewPermanent = number >= 11 && number <= 48;
			const isNewBaby = number >= 51 && number <= 85;

			// 영구치와 유치 동시 선택 방지
			if ((isExistingPermanent && isNewBaby) || (isExistingBaby && isNewPermanent)) {
				setMsg({
					visible: true,
					title: "선택 불가",
					msg: "영구치와 유치는 동시에 선택할 수 없습니다."
				});
				return;
			}

			setDataList(prevList => {
				const firstNullIndex = prevList.findIndex(item => !item.part);
				if (firstNullIndex === -1) return prevList;

				return prevList.map((item, index) => 
					index === firstNullIndex ? { ...item, part: number } : item
				);
			});
		}			
	};

	React.useEffect(() => {
		console.log("dataList ===> ", dataList);
	}, [dataList]);

	return (
		<div style={{ padding: '10px'}}>
			<MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
			{/* 데이터 번호 지정 현황 */}
			<div className='pb-3 d-flex justify-content-start align-items-center'>
				{ (!DRAW_INFO_ITEMS.includes(selItem?.ai_key)) &&
				<>			
					<Button className='mr-2' svgIcon={plusIcon} type="button" themeColor={'primary'} disabled={(dataList.length === 32)} onClick={handleAdd}></Button>
					<Button className='mr-2' svgIcon={minusIcon} type="button" themeColor={'error'} disabled={(dataList.length === 0)} onClick={handleDelete}></Button>
				</>			
				}
				<span className='font-weight-bold'>{`총 ${dataList.length}개 / 위치지정 ${dataList.filter(item => item.part).length}개`}</span>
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
										key={tooth.number}
										selected={isSelected(tooth.number)}
										style={{ 
											width: '30px',
											padding: '5px',
										}}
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
										key={tooth.number}
										style={{ 
											width: '30px',
											padding: '5px',
										}}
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
										key={tooth.number}
										style={{ 
											width: '30px',
											padding: '5px',
										}}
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
										key={tooth.number}
										style={{ 
											width: '30px',
											padding: '5px',
										}}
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
										key={tooth.number}
										style={{ 
											width: '30px',
											padding: '5px',
										}}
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
										key={tooth.number}
										style={{ 
											width: '30px',
											padding: '5px',
										}}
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
										key={tooth.number}
										style={{ 
											width: '30px',
											padding: '5px',
										}}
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
										key={tooth.number}
										style={{ 
											width: '30px',
											padding: '5px',
										}}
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
				<Button className='mr-2' themeColor={'primary'} onClick={handleSave}> 저장</Button>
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
		if(dataList.filter(item => item.part === null).length > 0) {
			setMsg({visible: true,title:"위치 미지정",msg:"위치 미지정 항목이 있습니다."});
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
		if(dataList.filter(item => item.part).length  === 2 ) {
			setMsg({visible: true,title:"추가불가",msg:"최대 악수를 넘어갑니다.2개까지만 추가 가능합니다."});
			return false;
		}
		return true;
	}

	/* 추가 버튼 클릭 */
	const handleAdd = () => {
		if(dataList.length === 2 ) {
			setMsg({visible: true,title:"추가불가",msg:"최대 악수를 넘어갑니다.2개까지만 추가 가능합니다."});
			return;
		}
		//빈항목 추가
		const newItem = {ai_key: selItem?.ai_key??null, code: selItem?.code, name: selItem?.name, part: null};
		console.log("newItem", newItem);
		setDataList([...dataList, newItem]);
	}
	/* 삭제 버튼 클릭 */
	const handleDelete = () => {
		if(dataList.length > 0 ) {
			
			if(dataList.filter(item => item.part === null).length === 0) {
				setMsg({visible: true,title:"삭제불가",msg:"위치지정이 되지 않은 항목만 삭제 가능합니다."});
				return
			}
			//part가 null인 아이템 삭제
			const newDataList = dataList.filter(item => item.part !== null);
			console.log("newDataList", newDataList);
			setDataList(newDataList);
		}
	}

	/* 영역 선택 클릭 */
	const handleClick = (part, isSelected) => {	
		console.log("handleClick", part, isSelected, selItem);

		if (isSelected) {
			// 선택 취소: 해당 part를 가진 아이템의 part를 null로 설정
			setDataList(prevList => 
				prevList.map(item => 
					item.part === part ? { ...item, part: null } : item
				)
			);
		} else {
			// 선택: part가 null인 첫 번째 아이템에 part 할당
			if(!itemCountValid()) {
				return;
			}

			setDataList(prevList => {
				const firstNullIndex = prevList.findIndex(item => !item.part);
				if (firstNullIndex === -1) return prevList;

				return prevList.map((item, index) => 
					index === firstNullIndex ? { ...item, part: part } : item
				);
			});
		}			
	};

	return (
		<div style={{ padding: '10px'}}>
			<MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
			{/* 데이터 번호 지정 현황 */}
			<div className='pb-3 d-flex justify-content-start align-items-center'>
				<Button className='mr-2' svgIcon={plusIcon} type="button" themeColor={'primary'} disabled={(dataList.length === 2)} onClick={handleAdd}></Button>
				<Button className='mr-2' svgIcon={minusIcon} type="button" themeColor={'error'} disabled={(dataList.length === 0)} onClick={handleDelete}></Button>
				<span className='font-weight-bold'>{`총 ${dataList.length}개 / 위치지정 ${dataList.filter(item => item.part).length}개`}</span>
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
		console.log("data", data);
		setDataList(data);
	}, [data]);

	// 선택된 영역 확인
	const isSelected = (part) => {
		return dataList?.some(item => item.part === part);
	};

	const handleSave = () => {
		/*if(dataList.filter(item => item.part === null).length > 0) {
			setMsg({visible: true,title:"위치 미지정",msg:"위치 미지정 항목이 있습니다."});
			return;
		}*/
		console.log("handleSave", dataList);

		onSave?.(dataList);
		onClose?.();
	}

	/* 아이템수에 대한 검증 */
	const itemCountValid = () => {
		if(dataList.length === dataList.filter(item => item.part).length ) {
			setMsg({visible: true,title:"추가불가",msg:"위치지정 갯수가 총 갯수와 같습니다. 항목을 추가하세요."});
			return false;
		}
		if(dataList.filter(item => item.part).length  === 1 ) {
			setMsg({visible: true,title:"추가불가",msg:"최대 악수를 넘어갑니다.2개까지만 추가 가능합니다."});
			return false;
		}
		return true;
	}

	/* 추가 버튼 클릭 */
	const handleAdd = () => {
		if(dataList.length === 1 ) {
			setMsg({visible: true,title:"추가불가",msg:"최대 악수를 넘어갑니다.1개까지만 추가 가능합니다."});
			return;
		}
		//빈항목 추가
		const newItem = {ai_key: selItem?.ai_key??null, code: selItem?.code, name: selItem?.name, part: null};
		console.log("newItem", newItem);
		setDataList([...dataList, newItem]);
	}
	/* 삭제 버튼 클릭 */
	const handleDelete = () => {
		if(dataList.length > 0 ) {
			
			if(dataList.filter(item => item.part === null).length === 0) {
				setMsg({visible: true,title:"삭제불가",msg:"위치지정이 되지 않은 항목만 삭제 가능합니다."});
				return
			}
			//part가 null인 아이템 삭제
			const newDataList = dataList.filter(item => item.part !== null);
			console.log("newDataList", newDataList);
			setDataList(newDataList);
		}
	}

	/* 영역 선택 클릭 */
	const handleClick = (part, isSelected) => {	
		console.log("handleClick", part, isSelected, selItem);
		
		
		if (isSelected) {
			// 선택 취소: 해당 part를 가진 아이템 삭제
			const newDataList = dataList.filter(item => item.part !== part);
			setDataList(newDataList);
		} else {
			// 선택: dataList에 추가
			const newItem = {ai_key: selItem?.ai_key??null, code: selItem?.code, name: selItem?.name, part: part};
			setDataList([...dataList, newItem]);
		}




		/*if (isSelected) {
			// 선택 취소: 해당 part를 가진 아이템의 part를 null로 설정
			setDataList(prevList => 
				prevList.map(item => 
					item.part === part ? { ...item, part: null } : item
				)
			);
		} else {
			// 선택: part가 null인 첫 번째 아이템에 part 할당
			if(!itemCountValid()) {
				return;
			}

			setDataList(prevList => {
				const firstNullIndex = prevList.findIndex(item => !item.part);
				if (firstNullIndex === -1) return prevList;

				return prevList.map((item, index) => 
					index === firstNullIndex ? { ...item, part: part } : item
				);
			});
		}	*/		
	};

	return (
		<div style={{ padding: '10px'}}>
			<MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
			{/* 데이터 번호 지정 현황 */}
			<div className='pb-3 d-flex justify-content-start align-items-center'>
				<Button className='mr-2' svgIcon={plusIcon} type="button" themeColor={'primary'} disabled={(dataList.length === 1)} onClick={handleAdd}></Button>
				<Button className='mr-2' svgIcon={minusIcon} type="button" themeColor={'error'} disabled={(dataList.length === 0)} onClick={handleDelete}></Button>
				<span className='font-weight-bold'>{`총 ${dataList.length}개 / 위치지정 ${dataList.filter(item => item.part).length}개`}</span>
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

	return (
		<div className="tooth-image" style={{
			width: '100%', 
			height: '100%', 
			padding: '2px',
			position: 'relative',
			display: 'flex',
			flexDirection: 'column'
		}}>
			{/* 상악 영역 */}
			<div style={{
				flex: 1,
				display: 'flex',
				borderBottom: '1px solid #000'
			}}>
				{
					//datas에 part가 1인 아이템이 있으며 상악으로 표시
					datas.some(item => item.part === 1) && (
						<div 
							style={{
								flex: 1,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								fontSize: '14px'
							}}
						>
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
						<div 
							style={{
								flex: 1,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								fontSize: '14px'
							}}
						>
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

	return (
		<div className="tooth-image" style={{
			width: '100%', 
			height: '100%', 
			padding: '2px',
			position: 'relative',
			display: 'flex',
			flexDirection: 'column'
		}}>
			{
				//datas에 part가 0인 아이템이 있으며 전악 으로 표시
				datas.some(item => item.part === 0) && (
					<div 
						style={{
							flex: 1,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							fontSize: '14px'
						}}
					>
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

	// 치아 번호를 그룹별로 분류하고 이름으로 변환
	const groupedTeeth = React.useMemo(() => {
		const groups = {
			'1': Array(8).fill(''), // 상단 우측
			'2': Array(8).fill(''), // 상단 좌측
			'3': Array(8).fill(''), // 하단 좌측
			'4': Array(8).fill(''), // 하단 우측
			'5': Array(5).fill(''), // 유치 상단 우측
			'6': Array(5).fill(''), // 유치 상단 좌측
			'7': Array(5).fill(''), // 유치 하단 좌측
			'8': Array(5).fill('')  // 유치 하단 우측
		};

		sortedData.forEach(item => {
			const partNum = Number(item.part);
			const position = Number(String(partNum).charAt(1)) - 1;
			
			// 유치 번호 변환 (50~80번대)
			if (partNum >= 51 && partNum <= 55) {
				// 상단 우측 유치 (중앙에서 바깥쪽으로)
				const toothLetter = String.fromCharCode(97 + position);
				groups['5'][4 - position] = toothLetter;
			} else if (partNum >= 61 && partNum <= 65) {
				// 상단 좌측 유치 (중앙에서 바깥쪽으로)
				const toothLetter = String.fromCharCode(97 + position);
				groups['6'][4 - position] = toothLetter;
			} else if (partNum >= 71 && partNum <= 75) {
				// 하단 좌측 유치 (중앙에서 바깥쪽으로)
				const toothLetter = String.fromCharCode(97 + position);
				groups['7'][4 - position] = toothLetter;
			} else if (partNum >= 81 && partNum <= 85) {
				// 하단 우측 유치 (중앙에서 바깥쪽으로)
				const toothLetter = String.fromCharCode(97 + position);
				groups['8'][4 - position] = toothLetter;
			} else {
				const group = String(partNum).charAt(0);
				if (group >= '1' && group <= '4') {
					const toothInfo = tooth_item.find(t => t.number === partNum);
					if (toothInfo) {
						// 성인치도 중앙에서 바깥쪽으로 표시되도록 수정
						groups[group][7 - position] = toothInfo.name;
					}
				}
			}
		});

		return groups;
	}, [sortedData]);

	return (
		<div className="tooth-image" style={{
			width: '100%', 
			height: '100%', 
			padding: '2px',
			position: 'relative',
			display: 'flex',
			flexDirection: 'column'
		}}>
			{/* 상단 영역 */}
			<div style={{
				flex: 1,
				display: 'flex',
				borderBottom: '1px solid #000'
			}}>
				{/* 상단 좌측 */}
				<div style={{
					flex: 1,
					borderRight: '1px solid #000',
					position: 'relative',
					display: 'flex',
					flexDirection: 'row'
				}}>
					{(groupedTeeth['1'].concat(groupedTeeth['5'])).map((name, index) => (
						<div key={index} style={{
							flex: 1,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							fontSize: '14px'
						}}>
							{name}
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
					{(groupedTeeth['2'].concat(groupedTeeth['6'])).map((name, index) => (
						<div key={index} style={{
							flex: 1,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							fontSize: '14px'
						}}>
							{name}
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
					borderRight: '1px solid #000',
					position: 'relative',
					display: 'flex',
					flexDirection: 'row'
				}}>
					{(groupedTeeth['4'].concat(groupedTeeth['8'])).map((name, index) => (
						<div key={index} style={{
							flex: 1,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							fontSize: '14px'
						}}>
							{name}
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
					{(groupedTeeth['3'].concat(groupedTeeth['7'])).map((name, index) => (
						<div key={index} style={{
							flex: 1,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							fontSize: '14px'
						}}>
							{name}
						</div>
					)).reverse()}
				</div>
			</div>
		</div>
	);
}


