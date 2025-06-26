/**
 * InviteLinkManage
 *-------------------------------------------------------------------------------------------
 * InviteLinkManage 모달
 * 앱 다운로드용 초대 링크 생성 및 복사 기능 제공
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { Dialog } from '@progress/kendo-react-dialogs';
import { useSelectHospitalStore } from 'libs';
import { MessageDialog } from 'components/common/MessageDialog';

/* 초대 링크 생성 관리 모달 */
export const InviteLinkManage = ({ isOpen, onClose }) => {
  const [msg, setMsg] = React.useState({visible:false});
  const {selectHospital} = useSelectHospitalStore();	// 선택 작업 의료기관
  const [copySuccess, setCopySuccess] = React.useState(false);

  // 초대 링크 생성
  const inviteLink = React.useMemo(() => {
    if (selectHospital?.id) {
      return `https://iclo-homeden.onelink.me/TunX/s4ahuun9?deep_link_value=${selectHospital.id}`;
    }
    return '';
  }, [selectHospital?.id]);

  // 클립보드에 링크 복사
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopySuccess(true);
      setMsg({
        visible: true,
        title: "복사 완료",
        msg: "초대 링크가 클립보드에 복사되었습니다.",
        isSuccess: true
      });
      // 3초 후 성공 상태 초기화
      setTimeout(() => setCopySuccess(false), 3000);
    } catch (err) {
      setMsg({
        visible: true,
        title: "복사 실패",
        msg: "링크 복사에 실패했습니다. 다시 시도해주세요."
      });
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
      
      <Dialog 
        title="초대 링크 생성"
        onClose={onClose}
        width={650}
        height={500}
        modal={true}
      >
        <div className="invite-link-container">
          <div className="intro-description">
            환자들이 홈덴 앱을 다운로드하고 바로 우리 병원으로 연결될 수 있는 전용 초대 링크를 생성합니다.
            링크를 복사하여 SNS, 메시지, 홈페이지 등에 공유하세요.
          </div>

          <div className="invite-link-section">
            <div className="hospital-info-card">
              <div className="hospital-info">
                <h4 className="hospital-name">{selectHospital?.name || '병원명 없음'}</h4>
              </div>
            </div>

            <div className="link-generation-card">
              <h4 className="card-title">생성된 초대 링크</h4>
              <div className="link-display-area">
                <div className="link-input-container">
                  <input 
                    type="text" 
                    value={inviteLink} 
                    readOnly 
                    className="link-input"
                    placeholder="병원이 선택되지 않았습니다."
                  />
                  <button 
                    onClick={copyToClipboard}
                    disabled={!inviteLink}
                    className={`copy-button ${copySuccess ? 'success' : ''}`}
                  >
                    {copySuccess ? (
                      <>
                        <svg className="icon" width="16" height="16" viewBox="0 0 24 24" fill="none">
                          <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        복사됨
                      </>
                    ) : (
                      <>
                        <svg className="icon" width="16" height="16" viewBox="0 0 24 24" fill="none">
                          <path d="M16 4H18C19.1046 4 20 4.89543 20 6V18C20 19.1046 19.1046 20 18 20H6C4.89543 20 4 19.1046 4 18V6C4 4.89543 4.89543 4 6 4H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <rect x="8" y="2" width="8" height="4" rx="1" ry="1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        복사
                      </>
                    )}
                  </button>
                </div>
              </div>
              
              <div className="link-description">
                <h5>링크 사용 방법:</h5>
                <ul>
                  <li>환자가 이 링크를 클릭하면 홈덴 앱 다운로드 페이지로 이동합니다.</li>
                  <li>앱 설치 후 자동으로 우리 병원이 연결된 상태로 시작됩니다.</li>
                  <li>환자는 별도로 병원을 검색하거나 선택할 필요가 없습니다.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <style>
          {`
            .invite-link-container {
              padding: 20px;
              max-width: 100%;
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            }
            
            .intro-description {
              color: #666;
              font-size: 15px;
              line-height: 1.5;
              margin-bottom: 24px;
              padding: 16px;
              background-color: #f8f9fa;
              border-radius: 8px;
              border-left: 4px solid #1976d2;
            }
            
            .invite-link-section {
              display: flex;
              flex-direction: column;
              gap: 20px;
            }
            
            .hospital-info-card,
            .link-generation-card {
              background-color: #fff;
              border-radius: 12px;
              box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
              overflow: hidden;
              transition: all 0.3s ease;
            }
            
            .hospital-info-card:hover,
            .link-generation-card:hover {
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            }
            
            .hospital-info {
              padding: 16px 20px;
              background: linear-gradient(135deg, #f0f7ff 0%, #e6effd 100%);
              border-left: 4px solid #1976d2;
            }
            
            .hospital-name {
              font-size: 18px;
              font-weight: 600;
              color: #1976d2;
              margin: 0;
            }
            
            .card-title {
              background-color: #f0f7ff;
              color: #1976d2;
              padding: 14px 20px;
              margin: 0;
              font-size: 16px;
              font-weight: 600;
              border-left: 4px solid #1976d2;
            }
            
            .link-display-area {
              padding: 20px;
            }
            
            .link-input-container {
              display: flex;
              gap: 12px;
              align-items: center;
            }
            
            .link-input {
              flex: 1;
              padding: 12px 16px;
              border: 2px solid #e0e0e0;
              border-radius: 8px;
              font-size: 14px;
              background-color: #f9f9f9;
              color: #333;
              font-family: monospace;
            }
            
            .link-input:focus {
              outline: none;
              border-color: #1976d2;
              background-color: #fff;
            }
            
            .copy-button {
              padding: 12px 20px;
              background-color: #1976d2;
              color: white;
              border: none;
              border-radius: 8px;
              cursor: pointer;
              font-size: 14px;
              font-weight: 500;
              display: flex;
              align-items: center;
              gap: 6px;
              transition: all 0.3s ease;
              min-width: 100px;
              justify-content: center;
            }
            
            .copy-button:hover:not(:disabled) {
              background-color: #1565c0;
              transform: translateY(-1px);
            }
            
            .copy-button:disabled {
              background-color: #ccc;
              cursor: not-allowed;
              transform: none;
            }
            
            .copy-button.success {
              background-color: #4caf50;
            }
            
            .copy-button.success:hover {
              background-color: #45a049;
            }
            
            .copy-button .icon {
              flex-shrink: 0;
            }
            
            .link-description {
              margin-top: 20px;
              padding: 16px;
              background-color: #f8f9fa;
              border-radius: 8px;
              border-left: 4px solid #17a2b8;
            }
            
            .link-description h5 {
              color: #17a2b8;
              margin: 0 0 12px 0;
              font-size: 15px;
              font-weight: 600;
            }
            
            .link-description ul {
              margin: 0;
              padding-left: 20px;
            }
            
            .link-description li {
              color: #666;
              line-height: 1.6;
              margin-bottom: 8px;
              font-size: 14px;
            }
          `}
        </style>
      </Dialog>
    </>
  );
}; 