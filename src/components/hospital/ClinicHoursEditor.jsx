import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardBody } from "@progress/kendo-react-layout";
import { TimePicker } from "@progress/kendo-react-dateinputs";
import { Button } from "@progress/kendo-react-buttons";
import { Checkbox } from "@progress/kendo-react-inputs";

export const ClinicHoursEditor = ({ data, onUpdate }) => {
  const defaultHours = {
    monday: { isOpen: true, start: "09:00", end: "18:00" },
    tuesday: { isOpen: true, start: "09:00", end: "18:00" },
    wednesday: { isOpen: true, start: "09:00", end: "18:00" },
    thursday: { isOpen: true, start: "09:00", end: "18:00" },
    friday: { isOpen: true, start: "09:00", end: "18:00" },
    saturday: { isOpen: true, start: "09:00", end: "13:00" },
    sunday: { isOpen: false, start: "09:00", end: "13:00" },
    holiday: { isOpen: false, start: "09:00", end: "13:00" }
  };

  const [hours, setHours] = useState(data?.clinic_hours || defaultHours);
  
  const handleChange = (day, field, value) => {
    setHours({
      ...hours,
      [day]: {
        ...hours[day],
        [field]: value
      }
    });
  };
  
  const handleSave = () => {
    if (onUpdate) {
      onUpdate(hours);
    }
  };
  
  const dayLabels = {
    monday: "월요일",
    tuesday: "화요일",
    wednesday: "수요일",
    thursday: "목요일",
    friday: "금요일",
    saturday: "토요일",
    sunday: "일요일",
    holiday: "공휴일"
  };

  return (
    <Card className="clinic-hours-editor">
      <CardHeader>
        <CardTitle>진료 시간 관리</CardTitle>
      </CardHeader>
      <CardBody>
        <div className="clinic-hours-table modern-table checkup-grid">
          <div className="table-header">
            <div className="header-cell day-header">요일</div>
            <div className="header-cell status-header">운영 여부</div>
            <div className="header-cell time-header">진료 시간</div>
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
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="clinic-hours-actions">
          <Button themeColor="primary" onClick={handleSave} className="save-button">저장</Button>
        </div>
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
          flex: 1;
          min-width: 100px;
        }
        
        .status-header {
          flex: 1;
          min-width: 120px;
        }
        
        .time-header {
          flex: 2;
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
          flex: 1;
          min-width: 100px;
          font-weight: 500;
          color: #333;
        }
        
        .status-cell {
          flex: 1;
          min-width: 120px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .time-cell {
          flex: 2;
        }
        
        .time-pickers {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        
        .time-picker-input {
          min-width: 110px;
        }
        
        .time-separator {
          color: #555;
          margin: 0 4px;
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