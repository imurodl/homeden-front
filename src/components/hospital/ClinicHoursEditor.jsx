import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardBody } from "@progress/kendo-react-layout";
import { TimePicker } from "@progress/kendo-react-dateinputs";
import { Button } from "@progress/kendo-react-buttons";
import { Checkbox } from "@progress/kendo-react-inputs";
import { useGet } from 'libs';

export const ClinicHoursEditor = ({ hospitalId, onUpdate }) => {
  const defaultHours = {
    monday: { isOpen: true, start: "09:00", end: "18:00", hasBreak: false, breakStart: "", breakEnd: "" },
    tuesday: { isOpen: true, start: "09:00", end: "18:00", hasBreak: false, breakStart: "", breakEnd: "" },
    wednesday: { isOpen: true, start: "09:00", end: "18:00", hasBreak: false, breakStart: "", breakEnd: "" },
    thursday: { isOpen: true, start: "09:00", end: "18:00", hasBreak: false, breakStart: "", breakEnd: "" },
    friday: { isOpen: true, start: "09:00", end: "18:00", hasBreak: false, breakStart: "", breakEnd: "" },
    saturday: { isOpen: true, start: "09:00", end: "13:00", hasBreak: false, breakStart: "", breakEnd: "" },
    sunday: { isOpen: false, start: "09:00", end: "13:00", hasBreak: false, breakStart: "", breakEnd: "" }
  };

  const [hours, setHours] = useState(defaultHours);
  const [dataLoaded, setDataLoaded] = useState(false);

  // hospitalId가 있을 때만 API 호출
  const { data: operationHoursData, isLoading } = useGet(
    hospitalId ? `/v1/member/operation-hours/${hospitalId}` : null,
    hospitalId ? [`getOperationHours`, hospitalId] : null,
    0,
    !!hospitalId,
    false
  );

  useEffect(() => {
    
    if (!hospitalId) {
      // hospitalId가 없으면 기본값 사용
      setHours(defaultHours);
      setDataLoaded(true);
      return;
    }

    if (!isLoading && !dataLoaded) {
      if (operationHoursData?.success && operationHoursData?.data && operationHoursData.data.length > 0) {
        const formattedHours = { ...defaultHours }; // 기본값으로 시작
        
        operationHoursData.data.forEach(hour => {
          const dayKey = getDayKey(hour.day_of_week);
          if (dayKey) {
            formattedHours[dayKey] = {
              isOpen: !hour.is_closed,
              start: hour.open_time || "09:00",
              end: hour.close_time || "18:00",
              hasBreak: !!(hour.break_start_time && hour.break_end_time),
              breakStart: hour.break_start_time || "",
              breakEnd: hour.break_end_time || ""
            };
          }
        });
        
        setHours(formattedHours);
      } else {
        setHours(defaultHours);
      }
      setDataLoaded(true);
    }
  }, [operationHoursData, isLoading, hospitalId, dataLoaded]);

  const getDayKey = (dayOfWeek) => {
    const dayMap = {
      1: 'monday',
      2: 'tuesday', 
      3: 'wednesday',
      4: 'thursday',
      5: 'friday',
      6: 'saturday',
      7: 'sunday'
    };
    return dayMap[dayOfWeek];
  };

  const handleChange = (day, field, value) => {
    const updatedDay = {
      ...hours[day],
      [field]: value
    };

    // 휴게시간 체크박스가 해제되면 휴게시간 데이터 초기화
    if (field === 'hasBreak' && !value) {
      updatedDay.breakStart = "";
      updatedDay.breakEnd = "";
    }

    // 휴진일로 설정되면 휴게시간도 함께 초기화
    if (field === 'isOpen' && !value) {
      updatedDay.hasBreak = false;
      updatedDay.breakStart = "";
      updatedDay.breakEnd = "";
    }

    setHours({
      ...hours,
      [day]: updatedDay
    });
  };
  
  const handleSave = () => {
    // 휴진일 때는 모든 시간을 null로 처리, hasBreak이 false일 때도 휴게시간을 null로 처리
    const formattedHours = Object.entries(hours).reduce((acc, [day, data]) => {
      acc[day] = {
        ...data,
        start: data.isOpen ? data.start : null,
        end: data.isOpen ? data.end : null,
        breakStart: data.isOpen && data.hasBreak ? (data.breakStart || null) : null,
        breakEnd: data.isOpen && data.hasBreak ? (data.breakEnd || null) : null
      };
      return acc;
    }, {});

    if (onUpdate) {
      onUpdate(formattedHours);
    }
  };
  
  const dayLabels = {
    monday: "월요일",
    tuesday: "화요일",
    wednesday: "수요일",
    thursday: "목요일",
    friday: "금요일",
    saturday: "토요일",
    sunday: "일요일"
  };

  return (
    <Card className="clinic-hours-editor">
      <CardHeader>
        <CardTitle>진료 시간 관리</CardTitle>
      </CardHeader>
      <CardBody>
        {isLoading && hospitalId ? (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            진료 시간 정보를 불러오는 중입니다...
          </div>
        ) : (
          <>
            <div className="clinic-hours-table modern-table checkup-grid">
              <div className="table-header">
                <div className="header-cell day-header">요일</div>
                <div className="header-cell status-header">운영 여부</div>
                <div className="header-cell time-header">진료 시간</div>
                <div className="header-cell break-header">휴게 시간</div>
              </div>
              
              <div className="table-body">
                {Object.keys(hours).map((day, index) => (
                  <div key={day} className={`table-row ${index % 2 === 1 ? 'row-alternate' : ''}`}>
                    <div className="cell day-cell">{dayLabels[day]}</div>
                    <div className="cell status-cell">
                      <Checkbox 
                        checked={hours[day].isOpen} 
                        onChange={e => handleChange(day, 'isOpen', e.value)}
                        label={hours[day].isOpen ? "진료" : "휴진"}
                      />
                    </div>
                    <div className="cell time-cell">
                      {hours[day].isOpen ? (
                        <div className="time-pickers">
                          <TimePicker 
                            className="time-picker-input"
                            value={new Date(`2022-01-01T${hours[day].start}`)}
                            onChange={e => handleChange(day, 'start', e.value.toLocaleTimeString('ko-KR', {hour: '2-digit', minute:'2-digit', hour12: false}))}
                            disabled={!hours[day].isOpen}
                            format="HH:mm"
                            placeholder="시작 시간"
                          />
                          <span className="time-separator">~</span>
                          <TimePicker 
                            className="time-picker-input"
                            value={new Date(`2022-01-01T${hours[day].end}`)}
                            onChange={e => handleChange(day, 'end', e.value.toLocaleTimeString('ko-KR', {hour: '2-digit', minute:'2-digit', hour12: false}))}
                            disabled={!hours[day].isOpen}
                            format="HH:mm"
                            placeholder="종료 시간"
                          />
                        </div>
                      ) : (
                        <div className="closed-message">-</div>
                      )}
                    </div>
                    <div className="cell break-cell">
                      {hours[day].isOpen ? (
                        <div className="break-controls-horizontal">
                          <div className="break-checkbox-wrapper">
                            <Checkbox 
                              checked={hours[day].hasBreak} 
                              onChange={e => handleChange(day, 'hasBreak', e.value)}
                              label={hours[day].hasBreak ? "" : "휴게시간 설정"}
                              disabled={!hours[day].isOpen}
                            />
                          </div>
                          {hours[day].hasBreak && hours[day].isOpen && (
                            <div className="time-pickers-inline">
                              <TimePicker 
                                className="time-picker-input-small"
                                value={hours[day].breakStart ? new Date(`2022-01-01T${hours[day].breakStart}`) : null}
                                onChange={e => handleChange(day, 'breakStart', e.value ? e.value.toLocaleTimeString('ko-KR', {hour: '2-digit', minute:'2-digit', hour12: false}) : "")}
                                disabled={!hours[day].isOpen || !hours[day].hasBreak}
                                format="HH:mm"
                                placeholder="시작"
                              />
                              <span className="time-separator">~</span>
                              <TimePicker 
                                className="time-picker-input-small"
                                value={hours[day].breakEnd ? new Date(`2022-01-01T${hours[day].breakEnd}`) : null}
                                onChange={e => handleChange(day, 'breakEnd', e.value ? e.value.toLocaleTimeString('ko-KR', {hour: '2-digit', minute:'2-digit', hour12: false}) : "")}
                                disabled={!hours[day].isOpen || !hours[day].hasBreak}
                                format="HH:mm"
                                placeholder="종료"
                              />
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="closed-message">-</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="clinic-hours-actions">
              <Button themeColor="primary" onClick={handleSave} className="save-button">저장</Button>
            </div>
          </>
        )}
      </CardBody>
      
      <style>{`
        .clinic-hours-editor {
          margin-bottom: 24px;
          width: 100%;
        }
        
        .clinic-hours-table {
          width: 100%;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
          transition: all 0.3s ease;
          border: 1px solid #e0e7ff;
          margin-bottom: 24px;
        }
        
        .clinic-hours-table:hover {
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
        }
        
        .table-header {
          display: flex;
          background: linear-gradient(to right, #f0f4ff, #e6f0ff);
          border-bottom: 1px solid #d8e2ff;
        }
        
        .header-cell {
          padding: 14px 16px;
          font-weight: 600;
          color: #2c2e3e;
          font-size: 14px;
          text-align: center;
        }
        
        .day-header {
          flex: 0.5;
          min-width: 60px;
          text-align: center;
        }
        
        .status-header {
          flex: 0.8;
          min-width: 100px;
        }
        
        .time-header {
          flex: 2;
        }

        .break-header {
          flex: 3;
          min-width: 320px;
        }
        
        .table-body {
          max-height: 500px;
          overflow-y: auto;
        }
        
        .table-row {
          display: flex;
          align-items: center;
          border-bottom: 1px solid #eef2ff;
          transition: all 0.25s ease;
        }
        
        .row-alternate {
          background-color: #f8faff;
        }
        
        .table-row:hover {
          background-color: #f0f7ff;
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.05);
          z-index: 1;
          position: relative;
        }
        
        .table-row:active {
          transform: translateY(0);
        }
        
        .cell {
          padding: 16px;
          font-size: 14px;
        }
        
        .day-cell {
          flex: 0.5;
          min-width: 60px;
          font-weight: 500;
          color: #333;
          text-align: center;
        }
        
        .status-cell {
          flex: 0.8;
          min-width: 100px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .time-cell, .break-cell {
          flex: 2;
        }
        
        .break-cell {
          flex: 3;
          min-width: 320px;
          width: 320px;
        }
        
        .time-pickers {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        
        .time-pickers-inline {
          display: flex;
          align-items: center;
          gap: 4px;
          width: 220px;
          justify-content: flex-start;
        }
        
        .break-controls {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }
        
        .break-controls-horizontal {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 8px;
          width: 100%;
          min-height: 40px;
        }
        
        .break-checkbox-wrapper {
          display: flex;
          justify-content: flex-start;
          min-width: 90px;
        }
        
        .time-picker-input {
          min-width: 150px;
        }
        
        .time-picker-input-small {
          min-width: 150px;
        }
        
        .time-separator {
          color: #555;
          margin: 0 4px;
          font-weight: 500;
        }
        
        .closed-message {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 40px;
          color: #999;
          font-size: 18px;
          font-weight: 500;
        }
        
        .clinic-hours-actions {
          margin-top: 24px;
          display: flex;
          justify-content: flex-end;
        }
        
        .save-button {
          padding: 8px 20px;
        }
        
        /* 체크박스 스타일 개선 */
        .k-checkbox-wrap {
          margin-right: 8px;
        }
        
        .k-checkbox:checked + .k-checkbox-label::before {
          background-color: #1976d2;
          border-color: #1976d2;
        }
        
        /* TimePicker 스타일 개선 */
        .k-timepicker {
          border-radius: 6px;
        }
        
        .k-timepicker .k-input {
          border-radius: 6px;
        }
        
        .k-timepicker:hover .k-input {
          border-color: #adb5bd;
        }
        
        .k-timepicker.k-state-focused .k-input {
          border-color: #1976d2;
          box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.2);
        }
      `}</style>
    </Card>
  );
} 