import React from 'react';
import { useLocation } from 'react-router-dom';

function QuestionnaireComplete() {
  const location = useLocation();
  const patientName = location.state?.patientName || '';
  const hospitalName = location.state?.hospitalName || '';

  return (
    <div style={{ 
      maxWidth: 420, 
      margin: "0 auto", 
      padding: 24,
      textAlign: 'center',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '80vh'
    }}>
      {/* 진행률 및 타이틀/설명 */}
      <div style={{ marginBottom: 16 }}>
        <div
          style={{
            fontWeight: 700,
            fontSize: 22,
            color: "#222",
            textAlign: "center",
            marginBottom: 4,
          }}
        >
          문진 완료
        </div>
        {/* 진행률 바 */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            margin: "16px 0",
          }}
        >
          <div
            style={{
              flex: 1,
              height: 12,
              background: "#F2CFCF",
              borderRadius: 12,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                background: "#FF5A5F",
                borderRadius: 4,
                transition: "width 0.3s",
              }}
            />
          </div>
        </div>
      </div>

      {/* 완료 메시지 */}
      <div style={{ margin: "32px 0 24px 0" }}>
        <div
          style={{
            fontFamily:
              'Pretendard, -apple-system, BlinkMacSystemFont, system-ui, Roboto, "Helvetica Neue", Arial, sans-serif',
            fontWeight: 700,
            fontSize: 28,
            color: "#313E47",
            letterSpacing: "-0.02em",
            lineHeight: 1.4,
            marginBottom: 32,
          }}
        >
          문진표 접수가 완료되었습니다.
        </div>
        <div
          style={{
            fontFamily:
              'Pretendard, -apple-system, BlinkMacSystemFont, system-ui, Roboto, "Helvetica Neue", Arial, sans-serif',
            fontWeight: 600,
            fontSize: 23,
            color: "#313E47",
            letterSpacing: "-0.02em",
            lineHeight: 1.4,
            marginBottom: 24,
          }}
        >
          {patientName}님 {hospitalName}에 예약해주셔서 진심으로 감사합니다.
        </div>
        <div
          style={{
            fontSize: 18,
            color: "#666",
            marginBottom: 32,
            lineHeight: 1.6,
          }}
        >
          작성해 주신 내용을 꼼꼼히 확인하여<br />
          편안하고 정확한 진료를 도와드리겠습니다.
        </div>

        {/* 병원 안내사항 */}
        <div style={{ 
          marginTop: 40,
          padding: "24px",
          background: "#F8F9FA",
          borderRadius: "16px",
          textAlign: "left"
        }}>
          <div style={{
            fontSize: 20,
            fontWeight: 600,
            color: "#313E47",
            marginBottom: 16
          }}>
            🏥 진료 전 안내사항
          </div>
          <ul style={{
            listStyle: "none",
            padding: 0,
            margin: 0,
            fontSize: 16,
            color: "#666",
            lineHeight: 1.8
          }}>
            <li style={{ marginBottom: 8 }}>• 예약 시간 10분 전 도착 부탁드립니다</li>
            <li style={{ marginBottom: 8 }}>• 신분증을 지참해주세요</li>
            <li style={{ marginBottom: 8 }}>• 복용 중인 약물이 있다면 함께 가져오시기 바랍니다</li>
          </ul>
        </div>

        <div style={{
          fontSize: 16,
          color: "#666",
          marginTop: 32,
          lineHeight: 1.6
        }}>
          건강한 미소를 위한 첫걸음을 함께 하겠습니다.<br />
          진료 당일 편안한 마음으로 방문해주시기 바라며,<br />
          궁금하신 점이 있으시면 언제든 문의해주세요.
        </div>

        <div style={{
          fontSize: 16,
          color: "#FF5A5F",
          marginTop: 24,
          fontWeight: 500
        }}>
          혹시 내원중이시라면 데스크에 방문하여 접수를 완료해주세요.
        </div>
      </div>
    </div>
  );
}

export default QuestionnaireComplete; 