/**
 * PaymentSchedulePanel
 *-------------------------------------------------------------------------------------------
 * PaymentSchedulePanel
 * 수납일정 관리
 * 일정의 추가 및 일정 수정 및 삭제 처리
 * 수정 이력 확인
 *-------------------------------------------------------------------------------------------
 */
import React from "react";
import ReactDOM from "react-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardHeader,
  CardBody,
} from "@progress/kendo-react-layout";
import { Button } from "@progress/kendo-react-buttons";
import { SvgIcon } from "@progress/kendo-react-common";
import { calendarIcon } from "@progress/kendo-svg-icons";
import { MessageDialog } from "components/common/MessageDialog";
import { EmojiText } from 'components/common/EmojiText';
import {
  useGet,
  usePut,
  useDelete,
  usePost,
  getFormatDate,
  convertKoreanPrice,
} from "libs";
import { PaymentSchedulePanelHistory } from "./PaymentSchedulePanelHistory";


/* 수납일정 리스트 판넬 */
export const PaymentSchedulePanel = React.memo((props) => {
  const { reportId, width } = props;
  const [msg, setMsg] = React.useState({ visible: false });
  const [dataList, setDataList] = React.useState([]);
  const queryClient = useQueryClient();
  const [openHistory, setOpenHistory] = React.useState({ visible: false });
  const [showModal, setShowModal] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState(null);

  const handleSuccess = React.useCallback((title, message) => {
    setMsg({ visible: true, title, msg: message, isSuccess: true });
  }, []);

  const handleError = React.useCallback(() => {
    setMsg({
      visible: true,
      title: "예상치료 종료 시기 정보 변경",
      msg: "변경에 실패했습니다",
    });
  }, []);

  /* 수납 일정 리스트 조회 */
  const { data } = useGet(
    `/v1/dentist/checkup3-report/report/payment-schedule/${reportId}`,
    [`getPaymentSchedule`, reportId],
    0,
    true,
    false
  );
  React.useEffect(() => {
    if (data?.success && data?.data) {
      const newData = data?.data.map((data) => {
        return {
          ...data,
          payment_date: getFormatDate(data?.payment_date, "yyyy/MM/dd"),
          payment_completed: data?.payment_completed === 1 ? true : false,
          updated: getFormatDate(data?.updated, "yyyy/MM/dd"),
          created: getFormatDate(data?.created, "yyyy/MM/dd"),
        };
      });
      // 날짜순 정렬 (오름차순 - 이른 날짜가 위로)
      newData.sort((a, b) => {
        const dateA = new Date(a.payment_date.replace(/\//g, '-'));
        const dateB = new Date(b.payment_date.replace(/\//g, '-'));
        return dateA - dateB;
      });
      setDataList(newData);
    }
  }, [data]);

  /* 수납일정 리스트 추가  */
  const { mutate: insertPaymentSchedule } = usePost(
    [`insertPaymentSchedule`],
    [],
    0,
    React.useCallback(
      (data) => {
        if (data?.success && data?.code === "0000") {
          handleSuccess("수납일정 추가", "수납일정 변경 완료");
          queryClient.invalidateQueries({
            queryKey: [`getPaymentSchedule`, reportId],
          });
        }
      },
      [handleSuccess, queryClient, reportId]
    ),
    handleError
  );

  /* 수납일정 리스트 수정  */
  const { mutate: updatePaymentSchedule } = usePut(
    [`updatePaymentSchedule`],
    [],
    0,
    React.useCallback(
      (data) => {
        if (data?.success && data?.code === "0000") {
          handleSuccess("수납일정 수정", "수납일정 수정 완료");
          queryClient.invalidateQueries({
            queryKey: [`getPaymentSchedule`, reportId],
          });
        }
      },
      [handleSuccess, queryClient, reportId]
    ),
    handleError
  );
  /* 수납일정 삭제 */
  const { mutate: deletePaymentSchedule } = useDelete(
    [`deletePaymentSchedule`],
    [],
    0,
    React.useCallback(
      (data) => {
        if (data?.success && data?.code === "0000") {
          handleSuccess("수납일정 삭제", "수납일정 삭제 완료");
          queryClient.invalidateQueries({
            queryKey: [`getPaymentSchedule`, reportId],
          });
        }
      },
      [handleSuccess, queryClient, reportId]
    ),
    handleError
  );


  //항목 삭제
  const removeRecord = React.useCallback((dataItem) => {
    if (dataItem?.id === null) {
      setDataList((prev) => prev.filter((item) => item.id !== null));
    } else {
      deletePaymentSchedule(
        `/v1/dentist/checkup3-report/report/payment-schedule/${reportId}/${dataItem?.id}`
      );
    }
  }, [deletePaymentSchedule, reportId]);

  //항목 저장
  const saveRecord = React.useCallback((dataItem) => {
    if (dataItem?.description && dataItem?.payment_date) {
      const body = {
        description: dataItem?.description,
        payment_completed: dataItem?.payment_completed ? 1 : 0,
        payment_price: dataItem?.payment_price,
        payment_date: new Date(dataItem?.payment_date),
      };
      if (dataItem?.id === null) {
        //추가
        insertPaymentSchedule({
          url: `/v1/dentist/checkup3-report/report/payment-schedule/${reportId}`,
          body: body,
        });
      } else {
        //수정
        updatePaymentSchedule({
          url: `/v1/dentist/checkup3-report/report/payment-schedule/${reportId}/${dataItem?.id}`,
          body: body,
        });
      }
      setShowModal(false);
      setEditingItem(null);
    } else {
      setMsg({
        visible: true,
        title: "수납일정 정보 변경",
        msg: "설명과 일정을 입력해주세요.",
      });
    }
  }, [insertPaymentSchedule, updatePaymentSchedule, reportId]);

  // 모달 열기
  const openModal = React.useCallback((item = null) => {
    if (item) {
      setEditingItem({...item});
    } else {
      setEditingItem({
        id: null,
        payment_date: getFormatDate(new Date(), "yyyy/MM/dd"),
        description: "",
        payment_completed: false,
        payment_price: 0,
      });
    }
    setShowModal(true);
  }, []);

  // 모달 닫기
  const closeModal = React.useCallback(() => {
    setShowModal(false);
    setEditingItem(null);
  }, []);

  return (
    <Card className="payment-schedule-card" style={{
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
      <MessageDialog
        msg={msg}
        setMsg={setMsg}
        onOk={() => setMsg({ visible: false })}
      />
      <PaymentSchedulePanelHistory
        reportId={reportId}
        data={openHistory}
        setData={setOpenHistory}
      />
      
      {/* 수납일정 입력 모달 - Portal로 렌더링 */}
      {showModal && ReactDOM.createPortal(
        <div className="payment-modal-overlay" onClick={closeModal}>
          <div className="payment-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="payment-modal-header">
              <h3>{editingItem?.id ? '수납일정 수정' : '수납일정 추가'}</h3>
              <button className="payment-close-btn" onClick={closeModal}>×</button>
            </div>
            <div className="payment-modal-body">
              <div className="payment-form-group">
                <label>일정</label>
                <input
                  type="date"
                  value={editingItem?.payment_date?.replace(/\//g, '-') || ''}
                  onChange={(e) => setEditingItem({
                    ...editingItem,
                    payment_date: e.target.value.replace(/-/g, '/')
                  })}
                  className="payment-form-input"
                />
              </div>
              <div className="payment-form-group">
                <label>수납여부</label>
                <label className="payment-checkbox-label">
                  <input
                    type="checkbox"
                    checked={editingItem?.payment_completed || false}
                    onChange={(e) => setEditingItem({
                      ...editingItem,
                      payment_completed: e.target.checked
                    })}
                  />
                  <span className={editingItem?.payment_completed ? 'completed' : 'pending'}>
                    {editingItem?.payment_completed ? '완료' : '미완료'}
                  </span>
                </label>
              </div>
              <div className="payment-form-group">
                <label>설명</label>
                <input
                  type="text"
                  value={editingItem?.description || ''}
                  onChange={(e) => setEditingItem({
                    ...editingItem,
                    description: e.target.value
                  })}
                  placeholder="치료 내용을 입력하세요"
                  className="payment-form-input"
                />
              </div>
              <div className="payment-form-group">
                <label>결제금액</label>
                <input
                  type="text"
                  value={editingItem?.payment_price?.toLocaleString() || '0'}
                  onChange={(e) => {
                    const value = e.target.value.replace(/,/g, '');
                    const numValue = value === '' ? 0 : parseInt(value, 10);
                    if (!isNaN(numValue)) {
                      setEditingItem({
                        ...editingItem,
                        payment_price: numValue
                      });
                    }
                  }}
                  className="payment-form-input text-right"
                />
              </div>
            </div>
            <div className="payment-modal-footer">
              <Button
                onClick={() => saveRecord(editingItem)}
                themeColor="primary"
                fillMode="solid"
                size="medium"
                style={{
                  fontSize: '13px',
                  padding: '6px 16px'
                }}
              >
                저장
              </Button>
              <Button
                onClick={closeModal}
                themeColor="base"
                fillMode="outline"
                size="medium"
                style={{
                  fontSize: '13px',
                  padding: '6px 16px'
                }}
              >
                취소
              </Button>
            </div>
          </div>
        </div>,
        document.body
      )}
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
            <SvgIcon icon={calendarIcon} style={{ color: 'white', fontSize: '20px' }} />
          </div>
          <div style={{ flex: 1 }}>
            <h4 className="header-title" style={{
              fontWeight: '700',
              color: '#1a202c',
              margin: 0,
              fontSize: '18px',
              letterSpacing: '-0.02em',
              lineHeight: '1.2'
            }}>수납일정</h4>
           
          </div>
          <div className='ml-auto d-flex' style={{ gap: '8px' }}>
            <Button 
              type="button" 
              themeColor='primary' 
              fillMode={'outline'} 
              size={'small'} 
              onClick={() => openModal()}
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
            <Button 
              type="button" 
              themeColor='primary' 
              fillMode={'outline'} 
              size={'small'} 
              onClick={() => setOpenHistory({ visible: true })}
              style={{
                borderRadius: '8px',
                padding: '8px 16px',
                fontWeight: '500',
                fontSize: '13px',
                border: '2px solid',
                transition: 'all 0.2s ease'
              }}
            >
              수정 이력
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
              <EmojiText style={{ fontSize: '20px' }}>💰</EmojiText>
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
                수납 일정을 저장하면 홈덴 앱에 연동되어 환자와 공유됩니다.<br/>
                수납한 경우 수납여부를 변경해주세요.<br/>
                수정 이력을 통해 수납관련 변경사항을 확인할 수 있습니다.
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
                  <SvgIcon icon={calendarIcon} />
                </div>
                <div className="empty-text">등록된 수납 일정이 없습니다</div>
                <div className="empty-subtext">수납 일정을 추가하여 환자와 공유하세요</div>
                <Button 
                  themeColor='primary' 
                  fillMode={'solid'} 
                  size='small' 
                  className="empty-add-button"
                  onClick={() => openModal()}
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
                      <th className="status-column">수납</th>
                      <th className="description-column">설명</th>
                      <th className="price-column">결제금액</th>
                      <th className="action-column">
                        <Button
                          onClick={() => openModal()}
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
                      <tr key={item.id || `new-${index}`}>
                        <td className="date-cell">
                          <span className="date-display">{item.payment_date}</span>
                        </td>
                        <td className="status-cell">
                          <span className={`payment-status ${item.payment_completed ? 'completed' : 'pending'}`}>
                            {item.payment_completed ? '완료' : '미완료'}
                          </span>
                        </td>
                        <td className="description-cell">
                          <span className="description-display">{item.description}</span>
                        </td>
                        <td className="price-cell">
                          <span className="price-display">{convertKoreanPrice(item.payment_price)}</span>
                        </td>
                        <td className="action-cell">
                          <div className="action-buttons">
                            <button
                              onClick={() => openModal(item)}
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
        .payment-schedule-card {
          overflow: visible !important;
        }
        
        .payment-schedule-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0,0,0,0.12);
        }
        
        .payment-schedule-card .k-card-body {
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
          min-width: 400px;
          border-collapse: collapse;
          font-size: 14px;
          table-layout: auto;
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
          white-space: nowrap;
        }
        
        .custom-schedule-table th.date-column {
          width: 120px;
          text-align: center;
        }
        
        .custom-schedule-table th.status-column {
          width: 80px;
          text-align: center;
        }
        
        .custom-schedule-table th.description-column {
          width: 120px;
          min-width: 120px;
        }
        
        .custom-schedule-table th.price-column {
          width: 130px;
          text-align: right;
        }
        
        .custom-schedule-table th.action-column {
          width: 90px;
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
          padding: 12px;
          vertical-align: middle;
          color: #334155;
        }
        
        .custom-schedule-table td.description-cell {
          min-width: 120px;
          white-space: normal;
          word-break: keep-all;
          padding: 12px 8px;
        }
        
        /* 날짜 셀 스타일 */
        .date-cell {
          white-space: nowrap;
          text-align: center;
        }
        
        .date-input-wrapper {
          display: flex;
          align-items: center;
          gap: 4px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 4px;
          padding: 4px 8px;
          transition: all 0.2s ease;
          height: 32px;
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
          width: 14px;
          height: 14px;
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
          font-size: 13px;
          color: #334155;
          width: 100%;
          padding: 0;
        }
        
        .date-input::-webkit-calendar-picker-indicator {
          display: none;
        }
        
        .date-display {
          font-weight: 500;
          color: #1e293b;
        }
        
        /* 상태 셀 스타일 */
        .status-cell {
          text-align: center;
        }
        
        .status-checkbox {
          width: 18px;
          height: 18px;
          cursor: pointer;
          accent-color: #4facfe;
        }
        
        .payment-status {
          display: inline-block;
          padding: 3px 10px;
          font-size: 11px;
          border-radius: 10px;
          font-weight: 500;
          white-space: nowrap;
        }
        
        .payment-status.completed {
          background-color: #d1fae5;
          color: #065f46;
        }
        
        .payment-status.pending {
          background-color: #fed7aa;
          color: #9a3412;
        }
        
        /* 설명 셀 스타일 */
        .description-input {
          width: 100%;
          padding: 6px 10px;
          border: 1px solid #e2e8f0;
          border-radius: 4px;
          font-size: 13px;
          color: #334155;
          background: white;
          transition: all 0.2s ease;
          outline: none;
          height: 32px;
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
          max-width: 110px;
          color: #475569;
          line-height: 1.5;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          text-align: left;
        }
        
        /* 가격 셀 스타일 */
        .price-cell {
          text-align: right;
        }
        
        .price-input {
          width: 100%;
          padding: 6px 10px;
          border: 1px solid #e2e8f0;
          border-radius: 4px;
          font-size: 13px;
          color: #334155;
          background: white;
          transition: all 0.2s ease;
          outline: none;
          text-align: right;
          height: 32px;
        }
        
        .price-input:hover {
          border-color: #93c5fd;
        }
        
        .price-input:focus {
          border-color: #4facfe;
          box-shadow: 0 0 0 3px rgba(79, 172, 254, 0.1);
        }
        
        .price-input::placeholder {
          color: #94a3b8;
        }
        
        .price-display {
          font-weight: 500;
          color: #1e293b;
          white-space: nowrap;
          display: block;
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
        
        .empty-add-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(79, 172, 254, 0.4) !important;
        }
        
        /* 컨테이너 높이 자동 조정 */
        .m-2 {
          overflow: visible !important;
          height: auto !important;
        }
        
        /* 모달 스타일 */
        .payment-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
        }
        
        .payment-modal-content {
          background: white;
          border-radius: 16px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
          width: 90%;
          max-width: 500px;
          max-height: 90vh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }
        
        .payment-modal-header {
          padding: 24px;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        
        .payment-modal-header h3 {
          margin: 0;
          font-size: 20px;
          font-weight: 600;
          color: #1a202c;
        }
        
        .payment-close-btn {
          background: none;
          border: none;
          font-size: 24px;
          color: #64748b;
          cursor: pointer;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          transition: all 0.2s ease;
        }
        
        .payment-close-btn:hover {
          background-color: #f1f5f9;
          color: #334155;
        }
        
        .payment-modal-body {
          padding: 24px;
          overflow-y: auto;
          flex: 1;
        }
        
        .payment-form-group {
          margin-bottom: 20px;
        }
        
        .payment-form-group label {
          display: block;
          margin-bottom: 8px;
          font-size: 14px;
          font-weight: 500;
          color: #475569;
        }
        
        .payment-form-input {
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
        
        /* 날짜 입력 필드 특별 처리 */
        .payment-form-input[type="date"] {
          position: relative;
          cursor: pointer;
        }
        
        /* 모달이 열려있을 때 body 스크롤 방지 */
        body:has(.payment-modal-overlay) {
          overflow: hidden;
        }
        
        .payment-form-input:hover {
          border-color: #93c5fd;
        }
        
        .payment-form-input:focus {
          border-color: #4facfe;
          box-shadow: 0 0 0 3px rgba(79, 172, 254, 0.1);
        }
        
        .payment-form-input.text-right {
          text-align: right;
        }
        
        .payment-checkbox-label {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
        }
        
        .payment-checkbox-label input[type="checkbox"] {
          width: 18px;
          height: 18px;
          cursor: pointer;
          accent-color: #4facfe;
        }
        
        .payment-checkbox-label span {
          font-size: 14px;
          padding: 4px 12px;
          border-radius: 12px;
          font-weight: 500;
        }
        
        .payment-checkbox-label span.completed {
          background-color: #d1fae5;
          color: #065f46;
        }
        
        .payment-checkbox-label span.pending {
          background-color: #fed7aa;
          color: #9a3412;
        }
        
        .payment-modal-footer {
          padding: 20px 24px;
          border-top: 1px solid #e2e8f0;
          display: flex;
          gap: 12px;
          justify-content: flex-end;
        }
        
        .payment-schedule-card .payment-modal-footer .k-button {
          padding: 10px 20px;
          font-size: 14px;
          font-weight: 500;
          border-radius: 8px;
          transition: all 0.2s ease;
        }
      `}
      </style>
    </Card>
  );
});
