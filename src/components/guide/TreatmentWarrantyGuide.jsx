import React, { useState } from 'react';
import { ImageModal } from './ImageModal';

function TreatmentWarrantyGuide() {
  const [modalState, setModalState] = useState({
    isOpen: false,
    imageSrc: '',
    imageAlt: ''
  });

  const openModal = (src, alt) => {
    setModalState({
      isOpen: true,
      imageSrc: src,
      imageAlt: alt
    });
  };

  const closeModal = () => {
    setModalState({
      isOpen: false,
      imageSrc: '',
      imageAlt: ''
    });
  };

  return (
    <div className="treatment-warranty-guide-content-container">
      <h1 className="treatment-warranty-guide-main-title" id="intro">✅ <span className="treatment-warranty-guide-bold">10. 치료보증 안내 및 발급 서류</span></h1>

      {/* 메인 섹션 */}
      <section className="treatment-warranty-guide-section" id="overview">
        <div className="treatment-warranty-guide-info-text">
          홈덴 커넥트의 상담화면에서는 진단서, 진료확인서, 인플란트 보증서 등 환자에게 제공할 서류(PDF)를 직접 등록하고 관리할 수 있습니다. <span className="treatment-warranty-guide-highlight">등록된 서류는 환자 홈덴 앱으로 전송됩니다.</span>
        </div>

        <div className="treatment-warranty-guide-feature-box">
          <div className="treatment-warranty-guide-icon">📑</div>
          <span className="treatment-warranty-guide-feature-title">기능 구성</span>
        </div>
        <ul className="treatment-warranty-guide-list">
          <li><b>[발급 서류 선택]:</b> 드롭다운 메뉴에서 등록된 서류 템플릿 중 선택<br/>
            예: 진단서, 임플란트 보증서, 진료확인서 등
          </li>
          <li><b>[발급서류 이름 직접 입력]:</b> 템플릿에 없는 경우, 사용자 정의 문서명을 입력하여 등록 기능<br/>
            예: "사보험 적용용 진료확인서"
          </li>
          <li><b>[파일 업로드]:</b> 발급 서류 선택후 → 서류 항목 오른쪽의 "+(서류 아이콘)을 클릭하면 파일 업로드가 열립니다.<br/>
            → 해당 PDF 파일을 선택하여 업로드합니다.
          </li>
          <li><b>[미리보기]:</b> 업로드한 파일은 [미리보기] 버튼을 눌러 사전 확인할 수 있습니다.</li>
          <li><span className="treatment-warranty-guide-stop-icon">🚫</span> <b>[삭제 버튼]:</b> 서류 오른쪽 삭각 삭제 버튼을 누워 잘못 등록한 문서 제거 기능</li>
        </ul>

        <img 
          src="/front_resource/guide_page/treatment_save1.png" 
          alt="치료보증 안내 및 발급서류" 
          className="treatment-warranty-guide-image clickable image-dashboard"
          onClick={() => openModal('/front_resource/guide_page/treatment_save1.png', '치료보증 안내 및 발급서류')}
        />
      </section>

      {/* 사용 예시 섹션 */}
      <section className="treatment-warranty-guide-section" id="usage">
        <div className="treatment-warranty-guide-tip-box">
          <div className="treatment-warranty-guide-icon">💡</div>
          <span className="treatment-warranty-guide-bold"> 사용 예시</span>
        </div>
        <ul className="treatment-warranty-guide-list">
          <li><b>진료확인서 등록</b><br/>
            → "진료확인서" 선택 → PDF 업로드
          </li>
          <li><b>임플란트 보증서 등록</b><br/>
            → "임플란트 보증서" 선택 → 병원 전용 양식 PDF 업로드
          </li>
          <li><b>자체 문서 등록</b><br/>
            → "서보항용 진료확인서" 직접 입력 → 서류 등록 PDF 업로드
          </li>
        </ul>

        <img 
          src="/front_resource/guide_page/treatment_save2.png" 
          alt="발급서류 업로드 화면" 
          className="treatment-warranty-guide-image clickable image-dashboard"
          onClick={() => openModal('/front_resource/guide_page/treatment_save2.png', '발급서류 업로드 화면')}
        />

        <div className="treatment-warranty-guide-warning-box">
          <span className="treatment-warranty-guide-red-icon">✓</span> <b>TIP</b>
          <ul className="treatment-warranty-guide-tip-list">
            <li>⚠️ 업로드 파일은 반드시 PDF 형식이어야 하며, JPG PNG 형식은 업로드 시 반영되지 않습니다."</li>
            <li>문서 등록후 계약서 전송 누르면 환자 홈댄 앱에 자동 전송됩니다.</li>
          </ul>
        </div>
      </section>

      <ImageModal 
        isOpen={modalState.isOpen}
        imageSrc={modalState.imageSrc}
        imageAlt={modalState.imageAlt}
        onClose={closeModal}
      />
    </div>
  );
}

export default TreatmentWarrantyGuide;