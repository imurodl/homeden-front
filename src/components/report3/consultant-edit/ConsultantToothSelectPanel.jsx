/**
 * ConsultantToothSelectPanel
 *-------------------------------------------------------------------------------------------
 * 치식 선택 팝업 - 상담용 (검증 없음)
 * ConsultantEditPanel에서 분리된 컴포넌트
 *-------------------------------------------------------------------------------------------
 */
import React from "react";
import { Button, ButtonGroup } from "@progress/kendo-react-buttons";
import { DRAW_INFO_ITEMS } from "data/defineDatas";

export const ConsultantToothSelectPanel = (props) => {
  const { selItem, data, onSave, onClose } = props;
  const [dataList, setDataList] = React.useState([]);
  
  React.useEffect(() => {
    setDataList(data || []);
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

    // 영구치
    for (let i = 18; i >= 11; i--) groups['1'].push({ number: i, name: i.toString() });
    for (let i = 21; i <= 28; i++) groups['2'].push({ number: i, name: i.toString() });
    for (let i = 31; i <= 38; i++) groups['3'].push({ number: i, name: i.toString() });
    for (let i = 48; i >= 41; i--) groups['4'].push({ number: i, name: i.toString() });
    
    // 유치 - 알파벳으로 표시
    for (let i = 55; i >= 51; i--) groups['5'].push({ number: i, name: String.fromCharCode(97 + (i % 10 - 1)) }); // a-e
    for (let i = 61; i <= 65; i++) groups['6'].push({ number: i, name: String.fromCharCode(97 + (i % 10 - 1)) }); // a-e
    for (let i = 71; i <= 75; i++) groups['7'].push({ number: i, name: String.fromCharCode(97 + (i % 10 - 1)) }); // a-e
    for (let i = 85; i >= 81; i--) groups['8'].push({ number: i, name: String.fromCharCode(97 + (i % 10 - 1)) }); // a-e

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

  // 치아 번호 클릭 - 간소화
  const handleClick = (number) => {
    const isCurrentlySelected = isSelected(number);
    
    if (isCurrentlySelected) {
      // 선택 취소
      if (DRAW_INFO_ITEMS.includes(selItem?.ai_key)) {
        // AI 항목은 part를 null로
        setDataList(prevList => 
          prevList.map(item => 
            item.part === number ? { ...item, part: null } : item
          )
        );
      } else {
        // 일반 항목은 제거
        setDataList(prevList => prevList.filter(item => item.part !== number));
      }
    } else {
      // 선택 추가
      const nullPartItem = dataList.find(item => item.part === null || item.part === 0);
      
      if (nullPartItem) {
        // 기존 null part 항목에 번호 할당
        setDataList(prevList =>
          prevList.map(item =>
            item === nullPartItem ? { ...item, part: number } : item
          )
        );
      } else {
        // 새 항목 추가
        const newItem = {
          ...selItem,
          part: number,
          select: 1
        };
        setDataList(prevList => [...prevList, newItem]);
      }
    }
  };

  // 저장 - 검증 없음
  const handleSave = () => {
    // part가 null이나 0인 항목은 제외하고 저장
    const validDataList = dataList.filter(item => item.part && item.part !== 0);
    onSave?.(validDataList);
    onClose?.();
  };

  // 모두 지우기 버튼 클릭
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
    <div style={{ padding: '10px' }}>
      {/* 데이터 번호 지정 현황 */}
      <div className='pb-3'>
        { (!DRAW_INFO_ITEMS.includes(selItem?.ai_key)) ? (
          <span className='font-weight-bold'>{`검진갯수 ${dataList.length}개 / 위치지정 ${dataList.filter(item => item.part).length}개`}</span>
        ) : (
          <div className='d-flex flex-row justify-content-between'>
            <span className='font-weight-bold'>{`검진갯수 ${dataList.length}개`}</span>
            <span className='font-weight-bold text-danger'>
              {`위치지정 ${dataList.filter(item => item.part > 0).length}개`}
            </span>
          </div>
        )}
      </div>

      {/* 치아 선택 버튼 그룹 */}
      <div style={{ backgroundColor: 'white', padding: '10px' }}>
        {/* 영구치 상단 영역 */}
        <div style={{ marginBottom: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '80px', textAlign: 'right', fontSize: '12px' }}>
              성인치 상악
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flex: 1 }}>
              {/* 상단 우측 (18-11) */}
              <ButtonGroup style={{ backgroundColor: 'white' }}>
                {groupedTeeth['1'].map((tooth) => (
                  <Button
                    togglable={true}
                    key={tooth.name}
                    selected={isSelected(tooth.number)}
                    style={getButtonStyle(isSelected(tooth.number))}
                    onClick={() => handleClick(tooth.number)}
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
                    onClick={() => handleClick(tooth.number)}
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
                    style={getButtonStyle(isSelected(tooth.number))}
                    onClick={() => handleClick(tooth.number)}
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
                    style={getButtonStyle(isSelected(tooth.number))}
                    onClick={() => handleClick(tooth.number)}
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
                    style={getButtonStyle(isSelected(tooth.number))}
                    onClick={() => handleClick(tooth.number)}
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
                    style={getButtonStyle(isSelected(tooth.number))}
                    onClick={() => handleClick(tooth.number)}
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
                    onClick={() => handleClick(tooth.number)}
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
                    onClick={() => handleClick(tooth.number)}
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
        <Button themeColor={'base'} onClick={onClose}>닫기</Button>
      </div>
    </div>
  );
};