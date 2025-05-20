import React from 'react';
import { Card, CardBody } from "@progress/kendo-react-layout";

/**
 * 환자 상세 정보 카드 컴포넌트
 * 환자의 기본정보, 내원정보, 건강정보, 보험정보를 카드 형태로 표시합니다.
 */
export const PatientDetailCards = ({ patient }) => {
  if (!patient) return null;
  
  return (
    <div style={{ 
      padding: '15px 10px',
      backgroundColor: '#f8f9fa', 
      borderRadius: '8px', 
      marginBottom: '15px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
      display: 'flex',
      flexWrap: 'wrap',
      gap: '15px'
    }}>
      {/* 기본정보 카드 */}
      <Card style={{ flex: 1, minWidth: '250px', maxWidth: 'calc(25% - 15px)' }}>
        <CardBody>
          <h4 style={{ 
            fontSize: '16px', 
            fontWeight: 'bold', 
            marginBottom: '15px',
            paddingBottom: '5px',
            borderBottom: '1px solid #e0e0e0',
            color: '#3a55da'
          }}>
            기본정보
          </h4>
          <div style={{ fontSize: '14px' }}>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>이름:</div>
              <div>{patient.name}</div>
            </div>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>생년월일:</div>
              <div>{patient.birth_date.toLocaleDateString('ko-KR')}</div>
            </div>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>나이:</div>
              <div>{patient.age}세 ({patient.age_group})</div>
            </div>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>성별:</div>
              <div>{patient.gender}</div>
            </div>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>연락처:</div>
              <div>{patient.phone_number}</div>
            </div>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>이메일:</div>
              <div>{patient.email}</div>
            </div>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>주소:</div>
              <div>{patient.address}</div>
            </div>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>비상연락처:</div>
              <div>{patient.emergency_contact}</div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* 내원정보 카드 */}
      <Card style={{ flex: 1, minWidth: '250px', maxWidth: 'calc(25% - 15px)' }}>
        <CardBody>
          <h4 style={{ 
            fontSize: '16px', 
            fontWeight: 'bold', 
            marginBottom: '15px',
            paddingBottom: '5px',
            borderBottom: '1px solid #e0e0e0',
            color: '#3a55da'
          }}>
            내원정보
          </h4>
          <div style={{ fontSize: '14px' }}>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>내원경로:</div>
              <div>{patient.referral_source}</div>
            </div>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>내원여부:</div>
              <div>{patient.has_visit ? '내원' : '비내원'}</div>
            </div>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>내원횟수:</div>
              <div>{patient.visit_count}회</div>
            </div>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>최근내원일:</div>
              <div>{patient.visit_date.toLocaleDateString('ko-KR')}</div>
            </div>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>내원목적:</div>
              <div>{patient.visit_purpose}</div>
            </div>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>불편부위:</div>
              <div>{patient.visit_area}</div>
            </div>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>상담결과:</div>
              <div>{patient.consultation_result || '-'}</div>
            </div>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>치료상태:</div>
              <div>{patient.treatment_status || '-'}</div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* 건강정보 카드 */}
      <Card style={{ flex: 1, minWidth: '250px', maxWidth: 'calc(25% - 15px)' }}>
        <CardBody>
          <h4 style={{ 
            fontSize: '16px', 
            fontWeight: 'bold', 
            marginBottom: '15px',
            paddingBottom: '5px',
            borderBottom: '1px solid #e0e0e0',
            color: '#3a55da'
          }}>
            건강정보
          </h4>
          <div style={{ fontSize: '14px' }}>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>알레르기:</div>
              <div>{patient.allergies}</div>
            </div>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>복용약물:</div>
              <div>{patient.medications}</div>
            </div>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>병력:</div>
              <div>{patient.medical_history}</div>
            </div>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>흡연여부:</div>
              <div>{patient.smoking ? '예' : '아니오'}</div>
            </div>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>임신여부:</div>
              <div>{patient.pregnancy ? '예' : '아니오'}</div>
            </div>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>주의사항:</div>
              <div>{patient.caution || '없음'}</div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* 보험정보 카드 */}
      <Card style={{ flex: 1, minWidth: '250px', maxWidth: 'calc(25% - 15px)' }}>
        <CardBody>
          <h4 style={{ 
            fontSize: '16px', 
            fontWeight: 'bold', 
            marginBottom: '15px',
            paddingBottom: '5px',
            borderBottom: '1px solid #e0e0e0',
            color: '#3a55da'
          }}>
            보험정보
          </h4>
          <div style={{ fontSize: '14px' }}>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <div style={{ minWidth: '80px', fontWeight: 'bold' }}>보험가입:</div>
              <div>{patient.has_insurance ? '예' : '아니오'}</div>
            </div>
            {patient.has_insurance && (
              <>
                <div style={{ display: 'flex', marginBottom: '8px' }}>
                  <div style={{ minWidth: '80px', fontWeight: 'bold' }}>보험사:</div>
                  <div>{patient.insurance_company}</div>
                </div>
                <div style={{ display: 'flex', marginBottom: '8px' }}>
                  <div style={{ minWidth: '80px', fontWeight: 'bold' }}>보험번호:</div>
                  <div>{patient.insurance_number}</div>
                </div>
                <div style={{ display: 'flex', marginBottom: '8px' }}>
                  <div style={{ minWidth: '80px', fontWeight: 'bold' }}>보험기간:</div>
                  <div>{patient.insurance_period}</div>
                </div>
                <div style={{ display: 'flex', marginBottom: '8px' }}>
                  <div style={{ minWidth: '80px', fontWeight: 'bold' }}>만료일:</div>
                  <div>{patient.insurance_expiry?.toLocaleDateString('ko-KR')}</div>
                </div>
              </>
            )}
            <div style={{ 
              marginTop: '8px', 
              backgroundColor: '#e8f5e9', 
              padding: '8px', 
              borderRadius: '4px', 
              fontSize: '13px' 
            }}>
              <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>안내사항</div>
              <div>온라인 문진을 통해 환자가 직접 입력한 정보입니다. 실제 보험 적용 여부는 확인이 필요합니다.</div>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}; 