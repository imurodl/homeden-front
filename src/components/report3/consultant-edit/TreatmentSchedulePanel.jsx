/**
 * TreatmentSchedulePanel
 *-------------------------------------------------------------------------------------------
 * TreatmentSchedulePanel 
 * 치료계획 일정 관리
 * 일정의 추가 및 일정 수정 및 삭제 처리
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Card,
  CardHeader,
  CardBody
} from "@progress/kendo-react-layout";
import { SvgIcon } from '@progress/kendo-react-common';
import { calendarDateIcon } from "@progress/kendo-svg-icons";
import { MessageDialog } from 'components/common/MessageDialog';
import { 
  useGet, usePut,useDelete,usePost,
  getFormatDate,
} from 'libs';
import { Button } from '@progress/kendo-react-buttons';
import { EmojiText } from 'components/common/EmojiText';



/* 예상치료 종료 시기 리스트 판넬 */
export const TreatmentSchedulePanel = React.memo((props) => {
  const {reportId, width} = props;
  const [msg, setMsg] = React.useState({visible:false});
  const [dataList, setDataList] = React.useState([]);
  const queryClient = useQueryClient();


  const handleSuccess = React.useCallback((title, message) => {
    setMsg({visible: true, title, msg: message, isSuccess: true});
  }, []);

  const handleError = React.useCallback(() => {
    setMsg({visible: true, title: '예상치료 종료 시기 정보 변경', msg: '변경에 실패했습니다'});
  }, []);

  /* 예상치료 종료 시기 리스트 조회 */
  const { data } = useGet(`/v1/dentist/checkup3-report/report/treatment-schedule/${reportId}`,[`getExpectSchedule`,reportId],0,true,false);
  React.useEffect(() => {
    if(data?.success && data?.data) {      
      const newData = data?.data.map((data) => ({
        ...data,
        treatment_date: getFormatDate(data?.treatment_date, "yyyy/MM/dd"),
        updated: getFormatDate(data?.updated, "yyyy/MM/dd"),
        created: getFormatDate(data?.created, "yyyy/MM/dd"),
      }));
      // 날짜순 정렬 (오름차순 - 이른 날짜가 위로)
      newData.sort((a, b) => {
        const dateA = new Date(a.treatment_date.replace(/\//g, '-'));
        const dateB = new Date(b.treatment_date.replace(/\//g, '-'));
        return dateA - dateB;
      });
      setDataList(newData);
    }   
  }, [data]);

  
 /* 예상치료 종료 시기 리스트 추가  */
 const { mutate: insertExpectSchedule } = usePost(
  [`insertExpectSchedule`], 
  [], 
  0,
  React.useCallback((data) => {
    if(data?.success && data?.code === "0000") {
      handleSuccess("예상치료 종료 일정 추가", "예상치료 종료 일정 추가 완료");
      queryClient.invalidateQueries({ queryKey: [`getExpectSchedule`,reportId] });
    }  
  }, [handleSuccess, queryClient, reportId]),
  handleError
);

/* 예상치료 종료 시기 리스트 수정  */
const { mutate: updateExpectSchedule} = usePut([`updateExpectSchedule`],
   [], 
   0, 
  React.useCallback((data) => {
    if(data?.success && data?.code === "0000") {
      handleSuccess("예상치료 종료 일정 수정", "예상치료 종료 일정 수정 완료");
      queryClient.invalidateQueries({ queryKey: [`getExpectSchedule`,reportId] }); //요청 리스트 무효화하고 다시 조회   
    }  
  }, [handleSuccess, queryClient, reportId]),
  handleError
);

/* 예상치료 종료 시기 삭제 */
const { mutate: deleteExpectSchedule} = useDelete([`deleteExpectSchedule`], 
  [], 
  0, 
  React.useCallback((data) => {
    if(data?.success && data?.code === "0000") {
      handleSuccess("예상치료 종료 일정 삭제", "예상치료 종료 일정 삭제 완료");
      queryClient.invalidateQueries({ queryKey: [`getExpectSchedule`,reportId] }); //요청 리스트 무효화하고 다시 조회   
    }  
  }, [handleSuccess, queryClient, reportId]),
  handleError
);
 
//항목 삭제
const removeRecord = React.useCallback((dataItem) => {
  if(dataItem?.id === null) {
    setDataList(prev => prev.filter((item) => item.id !== null));
  } else {
    deleteExpectSchedule(`/v1/dentist/checkup3-report/report/treatment-schedule/${reportId}/${dataItem?.id}`);
  }
}, [deleteExpectSchedule, reportId]);

//항목 저장
const saveRecord = React.useCallback((dataItem) => {
  if(dataItem?.description && dataItem?.treatment_date) {
    const body = {
      description: dataItem?.description,
      treatment_date: new Date(dataItem?.treatment_date)
    }
 
    if(dataItem?.id === null) {
      insertExpectSchedule({url:`/v1/dentist/checkup3-report/report/treatment-schedule/${reportId}`,body:body});
    } else {
      updateExpectSchedule({url:`/v1/dentist/checkup3-report/report/treatment-schedule/${reportId}/${dataItem?.id}`,body:body});
    }
  } else {
    setMsg({visible: true, title:"예상치료 종료 시기 정보 변경", msg:"설명과 일정을 입력해주세요."});
  }
}, [insertExpectSchedule, updateExpectSchedule, reportId]);

return (
  <Card className="treatment-schedule-card" style={{
    width: width,
    background: '#ffffff',
    border: 'none',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    borderRadius: '8px',
    transition: 'all 0.3s ease',
    height: 'auto',
    minHeight: 'auto',
    overflow: 'visible',
    flex: '0 0 auto',
    margin: '4px'
  }}>
    <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
    <CardHeader className="panel-header" 
          style={{
            display: 'flex',
            alignItems: 'center',
            background: 'linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%)',
            borderBottom: '1px solid rgba(0,0,0,0.06)',
            borderRadius: '12px 12px 0 0',
            minHeight: '80px',
            padding: '20px 24px',
            position: 'relative',
            overflow: 'visible'
          }}
      >  
      <div className="header-title-container" style={{ 
        position: 'relative', 
        zIndex: 1,
        display: 'flex',
        alignItems: 'center',
        width: '100%'
      }}>
        <div style={{
          width: '38px',
          height: '38px',
          background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: '20px',
          boxShadow: '0 8px 16px rgba(79, 172, 254, 0.25)',
          flexShrink: 0
        }}>
          <SvgIcon icon={calendarDateIcon} style={{ color: 'white', fontSize: '20px' }} />
        </div>
        <div style={{ flex: 1 }}>
          <h4 className="header-title" style={{
            fontWeight: '700',
            color: '#1a202c',
            margin: 0,
            fontSize: '18px',
            letterSpacing: '-0.02em',
            lineHeight: '1.2'
          }}>예상치료 종료 시기</h4>
         
        </div>
        <div className='ml-auto'>
          <Button 
            type="button" 
            themeColor='primary' 
            fillMode={'outline'} 
            size={'small'} 
            onClick={() => {
              const newItem = { 
                id: null, 
                treatment_date: getFormatDate(new Date(), "yyyy/MM/dd"), 
                description: "", 
                inEdit: true 
              };
              const newList = [...dataList, newItem];
              // 날짜순 정렬
              newList.sort((a, b) => {
                const dateA = new Date(a.treatment_date.replace(/\//g, '-'));
                const dateB = new Date(b.treatment_date.replace(/\//g, '-'));
                return dateA - dateB;
              });
              setDataList(newList);
            }}
            style={{
              borderRadius: '8px',
              padding: '8px 16px',
              fontWeight: '500',
              fontSize: '13px',
              border: '2px solid',
              transition: 'all 0.2s ease'
            }}
          >
            <span style={{ marginRight: '6px' }}>+</span>
            일정 추가
          </Button>
        </div>
      </div>
      {/* 배경 장식 요소 */}
      <div style={{
        position: 'absolute',
        top: '-40px',
        right: '-40px',
        width: '160px',
        height: '160px',
        background: 'radial-gradient(circle, rgba(79, 172, 254, 0.08) 0%, rgba(79, 172, 254, 0) 70%)',
        borderRadius: '50%',
        pointerEvents: 'none'
      }}></div>
    </CardHeader>
    <CardBody className='p-3' style={{ background: 'transparent' }}>
        {/* 상단 안내 메시지 */}
        <div style={{
          background: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)',
          borderRadius: '12px',
          padding: '16px 20px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          boxShadow: '0 2px 8px rgba(14, 165, 233, 0.15)',
          overflow: 'hidden'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            background: '#0ea5e9',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <EmojiText style={{ fontSize: '20px' }}>📅</EmojiText>
          </div>
          <div style={{ 
            flex: 1,
            overflow: 'hidden'
          }}>
            <p style={{
              margin: 0,
              fontSize: '14px',
              color: '#0c4a6e',
              fontWeight: '500',
              lineHeight: '1.5'
            }}>
              예상되는 치료 완료 시기를 일정별로 관리할 수 있습니다.<br/>
              각 치료 단계에 대한 예상 일정과 설명을 추가하여 환자와 공유하세요.
            </p>
          </div>
        </div>

        {/* 그리드 영역 */}
        <div className="grid-container" style={{
          background: '#ffffff',
          borderRadius: '12px',
          padding: '0',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          border: '1px solid rgba(0,0,0,0.04)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* 장식 요소 */}
          <div style={{
            position: 'absolute',
            top: '-20px',
            left: '-20px',
            width: '80px',
            height: '80px',
            background: 'radial-gradient(circle, rgba(79, 172, 254, 0.05) 0%, transparent 70%)',
            borderRadius: '50%',
            pointerEvents: 'none'
          }}></div>
          
          {/* 커스텀 테이블 */}
          {dataList.length === 0 ? (
            <div className="empty-schedule-container">
              <div className="empty-icon">
                <SvgIcon icon={calendarDateIcon} />
              </div>
              <div className="empty-text">등록된 일정이 없습니다</div>
              <div className="empty-subtext">치료 일정을 추가하여 환자와 공유하세요</div>
              <Button 
                themeColor='primary' 
                fillMode={'solid'} 
                size='small' 
                className="empty-add-button"
                onClick={() => {
                  const newItem = { 
                    id: null, 
                    treatment_date: getFormatDate(new Date(), "yyyy/MM/dd"), 
                    description: "", 
                    inEdit: true 
                  };
                  const newList = [...dataList, newItem];
                  // 날짜순 정렬
                  newList.sort((a, b) => {
                    const dateA = new Date(a.treatment_date.replace(/\//g, '-'));
                    const dateB = new Date(b.treatment_date.replace(/\//g, '-'));
                    return dateA - dateB;
                  });
                  setDataList(newList);
                }}
                style={{
                  borderRadius: '8px',
                  padding: '10px 20px',
                  fontWeight: '500',
                  fontSize: '14px',
                  background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                  border: 'none',
                  boxShadow: '0 4px 12px rgba(79, 172, 254, 0.3)',
                  transition: 'all 0.3s ease'
                }}
              >
                <span style={{ marginRight: '6px' }}>+</span>
                첫 일정 추가하기
              </Button>
            </div>
          ) : (
            <div className="custom-table-container">
              <table className="custom-schedule-table">
                <thead>
                  <tr>
                    <th className="date-column">일정</th>
                    <th className="description-column">설명</th>
                    <th className="action-column">
                      <Button
                        onClick={() => {
                          const newItem = { 
                            id: null, 
                            treatment_date: getFormatDate(new Date(), "yyyy/MM/dd"), 
                            description: "", 
                            inEdit: true 
                          };
                          const newList = [...dataList, newItem];
                          // 날짜순 정렬
                          newList.sort((a, b) => {
                            const dateA = new Date(a.treatment_date.replace(/\//g, '-'));
                            const dateB = new Date(b.treatment_date.replace(/\//g, '-'));
                            return dateA - dateB;
                          });
                          setDataList(newList);
                        }}
                        className="add-new-btn"
                        title="새 일정 추가"
                      >
                        <span className="plus-icon">+</span>
                      </Button>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {dataList.map((item, index) => (
                    <tr key={item.id || `new-${index}`} className={item.inEdit ? 'editing' : ''}>
                      <td className="date-cell">
                        {item.inEdit ? (
                          <div className="date-input-wrapper">
                            <SvgIcon 
                              icon={calendarDateIcon} 
                              className="calendar-icon"
                              onClick={() => {
                                const input = document.getElementById(`date-${index}`);
                                if (input) input.showPicker && input.showPicker();
                              }}
                            />
                            <input
                              id={`date-${index}`}
                              type="date"
                              value={item.treatment_date ? item.treatment_date.replace(/\//g, '-') : ''}
                              onChange={(e) => {
                                const newList = [...dataList];
                                newList[index].treatment_date = e.target.value.replace(/-/g, '/');
                                // 날짜 변경 시 정렬
                                newList.sort((a, b) => {
                                  const dateA = new Date(a.treatment_date.replace(/\//g, '-'));
                                  const dateB = new Date(b.treatment_date.replace(/\//g, '-'));
                                  return dateA - dateB;
                                });
                                setDataList(newList);
                              }}
                              className="date-input"
                            />
                          </div>
                        ) : (
                          <span className="date-display">{item.treatment_date}</span>
                        )}
                      </td>
                      <td className="description-cell">
                        {item.inEdit ? (
                          <input
                            type="text"
                            value={item.description || ''}
                            onChange={(e) => {
                              const newList = [...dataList];
                              newList[index].description = e.target.value;
                              setDataList(newList);
                            }}
                            placeholder="치료 내용을 입력하세요"
                            className="description-input"
                          />
                        ) : (
                          <span className="description-display">{item.description}</span>
                        )}
                      </td>
                      <td className="action-cell">
                        {item.inEdit ? (
                          <div className="action-buttons">
                            <button
                              onClick={() => {
                                if (item.description && item.treatment_date) {
                                  const newList = [...dataList];
                                  newList[index].inEdit = false;
                                  setDataList(newList);
                                  saveRecord(item);
                                } else {
                                  setMsg({visible: true, title:"예상치료 종료 시기 정보 변경", msg:"설명과 일정을 입력해주세요."});
                                }
                              }}
                              className="save-btn"
                              title="저장"
                            >
                              <EmojiText style={{ fontSize: '14px' }}>✅</EmojiText>
                            </button>
                            <button
                              onClick={() => {
                                if (item.id === null) {
                                  setDataList(dataList.filter((_, i) => i !== index));
                                } else {
                                  const newList = [...dataList];
                                  newList[index] = {...data?.data?.find(d => d.id === item.id), 
                                    treatment_date: getFormatDate(data?.data?.find(d => d.id === item.id)?.treatment_date, "yyyy/MM/dd")
                                  };
                                  setDataList(newList);
                                }
                              }}
                              className="cancel-btn"
                              title="취소"
                            >
                              <EmojiText style={{ fontSize: '14px' }}>❌</EmojiText>
                            </button>
                          </div>
                        ) : (
                          <div className="action-buttons">
                            <button
                              onClick={() => {
                                const newList = [...dataList];
                                newList[index].inEdit = true;
                                setDataList(newList);
                              }}
                              className="edit-btn"
                              title="수정"
                            >
                              <EmojiText style={{ fontSize: '14px' }}>✏️</EmojiText>
                            </button>
                            <button
                              onClick={() => removeRecord(item)}
                              className="delete-btn"
                              title="삭제"
                            >
                              <EmojiText style={{ fontSize: '14px' }}>🗑️</EmojiText>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>         
    </CardBody>

    <style>
      {`
        /* Twemoji 크기와 정렬 */
        .twemoji {
          width: 1em;
          height: 1em;
          vertical-align: -0.125em;
        }
        
        /* 카드 스타일 */
        .treatment-schedule-card {
          overflow: visible !important;
        }
        
        .treatment-schedule-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0,0,0,0.12);
        }
        
        .treatment-schedule-card .k-card-body {
          overflow: visible !important;
        }
        
        /* 패널 헤더 오버플로우 방지 */
        .panel-header {
          overflow: visible !important;
        }
        
        .header-title-container {
          display: flex;
          align-items: center;
          height: 100%;
        }
        
        /* 커스텀 테이블 스타일 */
        .custom-table-container {
          width: 100%;
          overflow-x: auto;
          border-radius: 8px;
          background: white;
        }
        
        .custom-schedule-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }
        
        .custom-schedule-table thead {
          background: linear-gradient(to bottom, #f8f9fa, #f1f5f9);
          border-bottom: 2px solid #e2e8f0;
        }
        
        .custom-schedule-table th {
          padding: 16px;
          text-align: left;
          font-weight: 600;
          color: #475569;
          font-size: 13px;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }
        
        .custom-schedule-table th.date-column {
          width: 180px;
          min-width: 180px;
        }
        
        .custom-schedule-table th.description-column {
          width: auto;
        }
        
        .custom-schedule-table th.action-column {
          width: 120px;
          min-width: 120px;
          text-align: center;
          padding: 8px;
        }
        
        .custom-schedule-table tbody tr {
          border-bottom: 1px solid #f1f5f9;
          transition: all 0.2s ease;
        }
        
        .custom-schedule-table tbody tr:hover {
          background-color: rgba(79, 172, 254, 0.04);
        }
        
        .custom-schedule-table tbody tr.editing {
          background-color: rgba(79, 172, 254, 0.02);
        }
        
        .custom-schedule-table td {
          padding: 16px;
          vertical-align: middle;
          color: #334155;
        }
        
        /* 날짜 셀 스타일 */
        .date-cell {
          white-space: nowrap;
        }
        
        .date-input-wrapper {
          display: flex;
          align-items: center;
          gap: 8px;
          background: white;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          padding: 8px 12px;
          transition: all 0.2s ease;
        }
        
        .date-input-wrapper:hover {
          border-color: #93c5fd;
        }
        
        .date-input-wrapper:focus-within {
          border-color: #4facfe;
          box-shadow: 0 0 0 3px rgba(79, 172, 254, 0.1);
        }
        
        .calendar-icon {
          color: #4facfe;
          width: 18px;
          height: 18px;
          cursor: pointer;
          flex-shrink: 0;
          transition: transform 0.2s ease;
        }
        
        .calendar-icon:hover {
          transform: scale(1.1);
        }
        
        .date-input {
          border: none;
          outline: none;
          background: transparent;
          font-size: 14px;
          color: #334155;
          width: 100%;
        }
        
        .date-input::-webkit-calendar-picker-indicator {
          display: none;
        }
        
        .date-display {
          font-weight: 500;
          color: #1e293b;
        }
        
        /* 설명 셀 스타일 */
        .description-input {
          width: 100%;
          padding: 10px 14px;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          font-size: 14px;
          color: #334155;
          background: white;
          transition: all 0.2s ease;
          outline: none;
        }
        
        .description-input:hover {
          border-color: #93c5fd;
        }
        
        .description-input:focus {
          border-color: #4facfe;
          box-shadow: 0 0 0 3px rgba(79, 172, 254, 0.1);
        }
        
        .description-input::placeholder {
          color: #94a3b8;
        }
        
        .description-display {
          display: block;
          color: #475569;
          line-height: 1.5;
        }
        
        /* 액션 버튼 스타일 */
        .action-cell {
          text-align: center;
        }
        
        .action-buttons {
          display: flex;
          gap: 6px;
          justify-content: center;
          align-items: center;
        }
        
        .action-buttons button {
          width: 36px;
          height: 36px;
          border: none;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          cursor: pointer;
          transition: all 0.2s ease;
          outline: none;
        }
        
        .edit-btn {
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
          color: white;
        }
        
        .edit-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(79, 172, 254, 0.3);
        }
        
        .delete-btn {
          background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
          color: white;
        }
        
        .delete-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(250, 112, 154, 0.3);
        }
        
        .save-btn {
          background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
          color: white;
          font-weight: bold;
        }
        
        .save-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(67, 233, 123, 0.3);
        }
        
        .cancel-btn {
          background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
          color: #475569;
          font-weight: bold;
        }
        
        .cancel-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        
        /* 헤더의 추가 버튼 */
        .add-new-btn {
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
          color: white;
          border: none;
          border-radius: 8px;
          padding: 8px 16px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .add-new-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(79, 172, 254, 0.3);
        }
        
        .plus-icon {
          font-size: 16px;
          font-weight: bold;
        }
        
        /* 그리드 컨테이너 */
        .grid-container {
          overflow: visible !important;
        }
        
        /* 그리드 표 스타일 개선 */
        .treatment-schedule-grid.k-grid {
          border: none !important;
          background: transparent !important;
          overflow: visible;
          box-shadow: none !important;
        }
        
        .treatment-schedule-grid.k-grid .k-grid-header {
          background: transparent !important;
          border: none !important;
        }
        
        .treatment-schedule-grid.k-grid .k-table-th {
          background: linear-gradient(to bottom, #f8f9fa, #f1f5f9);
          font-weight: 600;
          color: #475569;
          padding: 14px 16px;
          border: none !important;
          border-bottom: 2px solid #e2e8f0 !important;
          height: 48px;
          font-size: 13px;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }
        
        .treatment-schedule-grid.k-grid .k-table-th:first-child {
          border-radius: 12px 0 0 0;
        }
        
        .treatment-schedule-grid.k-grid .k-table-th:last-child {
          border-radius: 0 12px 0 0;
        }
        
        .treatment-schedule-grid.k-grid tbody tr {
          transition: all 0.2s ease;
          border: none !important;
        }
        
        .treatment-schedule-grid.k-grid tbody tr:hover {
          background-color: rgba(79, 172, 254, 0.04);
          transform: scale(1.005);
        }
        
        .treatment-schedule-grid.k-grid td {
          padding: 12px 16px;
          vertical-align: middle;
          border: none !important;
          border-bottom: 1px solid #f1f5f9 !important;
          height: 52px;
          font-size: 14px;
          color: #334155;
        }
        
        .treatment-schedule-grid.k-grid tbody tr:last-child td {
          border-bottom: none !important;
        }
        
        /* 버튼 스타일 개선 */
        .treatment-schedule-grid.k-grid .k-button {
          border-radius: 6px;
          transition: all 0.2s ease;
          font-weight: 500;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }
        
        .treatment-schedule-grid.k-grid .k-button:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        
        /* 편집/삭제 버튼 스타일 개선 */
        .treatment-schedule-grid.k-grid .k-command-cell .k-button {
          margin: 0 3px;
          min-width: 36px;
          height: 32px;
          padding: 0 12px;
          font-size: 12px;
          font-weight: 500;
          border-radius: 6px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }
        
        .treatment-schedule-grid.k-grid .k-command-cell {
          text-align: center !important;
          white-space: nowrap;
          padding: 12px 8px !important;
          vertical-align: middle;
        }
        
        .treatment-schedule-grid.k-grid .k-command-cell .btn-actions-container {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 6px;
          height: 100%;
        }
        
        .treatment-schedule-grid.k-grid .k-command-cell .edit-btn {
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%) !important;
          color: white !important;
          border: none !important;
        }
        
        .treatment-schedule-grid.k-grid .k-command-cell .delete-btn {
          background: linear-gradient(135deg, #fa709a 0%, #fee140 100%) !important;
          color: white !important;
          border: none !important;
        }
        
        .treatment-schedule-grid.k-grid .k-command-cell .save-btn {
          background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%) !important;
          color: white !important;
          border: none !important;
        }
        
        .treatment-schedule-grid.k-grid .k-command-cell .cancel-btn {
          background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%) !important;
          color: #475569 !important;
          border: none !important;
        }
        
        /* 입력 필드 개선 */
        .treatment-schedule-grid.k-grid input, 
        .treatment-schedule-grid.k-grid .k-input, 
        .treatment-schedule-grid.k-grid .k-dropdown {
          border-radius: 8px;
          border: 2px solid #e2e8f0;
          height: 36px;
          min-height: 36px;
          padding: 0 12px;
          font-size: 14px;
          background: white;
          transition: all 0.2s ease;
        }
        
        .treatment-schedule-grid.k-grid input:focus,
        .treatment-schedule-grid.k-grid .k-input:focus {
          border-color: #4facfe;
          box-shadow: 0 0 0 3px rgba(79, 172, 254, 0.1);
          outline: none;
        }

        /* 설명 셀 스타일 - 말줄임표 적용 */
        .description-cell-content {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 100%;
          display: block;
          font-size: 14px;
          color: #475569;
        }
        
        .description-input {
          width: 100% !important;
          font-size: 14px !important;
        }
        
        /* 모든 셀의 높이 통일 */
        .treatment-schedule-grid.k-grid tr {
          height: 52px;
        }
        
        .treatment-schedule-grid.k-grid tr.k-grid-edit-row {
          height: 52px;
          background: rgba(79, 172, 254, 0.02) !important;
        }
        
        /* 빈 상태 스타일 개선 */
        .empty-schedule-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px 20px;
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          border-radius: 12px;
          margin: 20px;
        }
        
        .empty-icon {
          width: 80px;
          height: 80px;
          background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 24px;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
        }
        
        .empty-icon svg {
          color: #4facfe;
          width: 36px;
          height: 36px;
        }
        
        .empty-text {
          font-size: 18px;
          color: #334155;
          margin-bottom: 8px;
          font-weight: 600;
        }
        
        .empty-subtext {
          font-size: 14px;
          color: #64748b;
          margin-bottom: 24px;
        }
        
        .empty-subtext {
          font-size: 14px;
          color: #64748b;
          margin-bottom: 24px;
        }
        
        .empty-add-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(79, 172, 254, 0.4) !important;
        }
        
        /* 날짜 입력 컨테이너 스타일 */
        .date-input-container {
          display: flex;
          align-items: center;
          width: 100%;
          position: relative;
          background-color: white;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          padding: 0 12px;
          height: 36px;
          transition: all 0.2s ease;
        }
        
        .date-icon {
          color: #4facfe;
          width: 18px;
          height: 18px;
          margin-right: 8px;
          flex-shrink: 0;
          cursor: pointer;
          transition: transform 0.2s ease;
        }
        
        .date-icon:hover {
          transform: scale(1.1);
        }
        
        .date-input {
          border: none !important;
          background: transparent !important;
          padding: 0 !important;
          margin: 0 !important;
          width: 100% !important;
          height: 100% !important;
          box-shadow: none !important;
          outline: none !important;
          font-size: 14px !important;
          color: #334155 !important;
        }
        
        .date-input::-webkit-calendar-picker-indicator {
          display: none;
        }
        
        .date-input-container:hover {
          border-color: #93c5fd;
        }
        
        .date-input-container:focus-within {
          border-color: #4facfe;
          box-shadow: 0 0 0 3px rgba(79, 172, 254, 0.1);
        }
        
        /* 컨테이너 높이 자동 조정 */
        .m-2 {
          overflow: visible !important;
          height: auto !important;
        }
      `}
    </style>
  </Card>
  );
});