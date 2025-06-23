# 프로젝트 관련 메모

## ⚠️ 중요 주의사항: agree_contract 필드 ⚠️

### 절대 수정하지 마세요!
`agree_contract` 필드는 **환자 앱에서만 업데이트되는 읽기 전용 필드**입니다.

### 문제점
병원 웹에서 이 필드를 API 요청 body에 포함시키면 백엔드에서 다음 에러가 발생합니다:
```
JSON parse error: Unrecognized field "agree_contract"
```

### 주의할 파일들
다음 파일들에서 API 요청 body를 생성할 때 **절대 agree_contract를 추가하지 마세요**:
- `/src/components/report3/Checkup3TopBar.jsx` (line 484-501)
- `/src/components/report3/consultant-edit/utils/dataHandlers.js` (line 164-171)
- `/src/pages/report3/Checkup3Consultant.jsx` (line 593-614)

### 잘못된 예시 ❌
```javascript
const body = {
  agree_contract: 0,  // ❌ 절대 추가하면 안 됨!
  agree_contract: checkup3Data?.agree_contract,  // ❌ 이것도 안 됨!
  agree_contract: determineAgreeContract(),  // ❌ 이것도 안 됨!
  // ... 다른 필드들
};
```

### 올바른 예시 ✅
```javascript
const body = {
  // agree_contract 필드 없음!
  consultant_memo: "",
  treatment_plan_final_price: 0,
  // ... 다른 필드들
};
```

## InHospitalCheckup.jsx 상태 관리

위치: `/Users/dev_kong/Desktop/homeden-front/src/pages/report3/InHospitalCheckup.jsx`

### 상태 조건 (CommandCell 적용)

1. **진행예정 상태** (노랑, 준비중)
   - 조건: `checkup_status === 0 && consultant_status === 0`
   - 설명: 아직 체크업도 상담도 시작하지 않은 상태

2. **진행중 상태** (파랑, 진행중)
   - 조건: `checkup_status > 0 && consultant_status === 0`
   - 설명: 체크업 시작했으나 상담은 아직 시작하지 않은 상태

3. **상담예정 상태** (주황, 준비중)
   - 조건: `checkup_status === 2 && consultant_status < 2`
   - 설명: 체크업 완료했으나 상담은 아직 완료하지 않은 상태

4. **접수완료 상태** (회색, 완료)
   - 조건: `consultant_status === 2`
   - 설명: 상담까지 완료된 상태

### 상태 코드

- **checkup_status** (체크업 상태)
  - 0: 미시작
  - 1: 진행중
  - 2: 진행완료

- **consultant_status** (상담 상태)
  - 0: 예정없음
  - 1: 진행중
  - 2: 진행완료

- **treatment_status** (접수 처리 상태)
  - 0: 없음
  - 1: 접수중
  - 2: 접수보류
  - 3: 접수취소
  - 4: 접수완료

### 종합 상태 (total_status)
- 계산식: `checkup_status + consultant_status*10 + treatment_status*100`
- 예시:
  - 0: 미시작
  - 1: 진행중
  - 2: 진행완료
  - 12: 상담중
  - 22: 상담완료
  - 122: 접수중
  - 222: 접수보류
  - 322: 접수취소
  - 422: 접수완료

## EditorCustom2 자동 높이 조절 솔루션

### 문제점
- Kendo Editor를 사용하는 EditorCustom2 컴포넌트에서 긴 텍스트 입력 시 스크롤이 생기는 문제
- `height` prop이 고정값으로 설정되어 컨텐츠에 따른 자동 확장 불가

### 해결 방법

#### 1. 동적 높이 상태 관리
```javascript
const [editorHeight, setEditorHeight] = React.useState('300px');
```

#### 2. iframe 내부 컨텐츠 높이 감지
```javascript
React.useEffect(() => {
  const adjustHeight = () => {
    const editorElement = document.querySelector('.contractual-precautions-editor');
    if (editorElement) {
      const iframe = editorElement.querySelector('iframe');
      if (iframe && iframe.contentDocument) {
        const body = iframe.contentDocument.body;
        if (body) {
          const contentHeight = body.scrollHeight;
          const newHeight = Math.max(300, contentHeight + 50);
          setEditorHeight(`${newHeight}px`);
        }
      }
    }
  };
  
  // 지연 실행으로 에디터가 완전히 로드된 후 실행
  const timer = setTimeout(adjustHeight, 500);
  return () => clearTimeout(timer);
}, [editorContent]);
```

#### 3. 컴포넌트 구조
```jsx
<div className="contractual-precautions-editor">
  <EditorCustom2
    ref={editorRef}
    data={editorContent}
    className='editor-content'
    hideToolBar={true}
    resizable={false}
    height={editorHeight}  // 동적 높이 적용
    resize={'none'}
    editable={true}
    // ... 기타 props
  />
</div>
```

#### 4. CSS 스타일링
```css
.contractual-precautions-editor .k-editor {
  border-radius: 10px !important;
  border: 2px solid #e2e8f0 !important;
  overflow: hidden;
}

.contractual-precautions-editor iframe {
  min-height: 200px !important;
}
```

### 사용 예시
- ContractualPrecautionsEditor 컴포넌트에서 적용
- 텍스트 길이에 관계없이 스크롤 없이 전체 내용 표시
- 최소 높이 300px 유지, 컨텐츠에 따라 자동 확장

### 주의사항
- iframe이 로드되는 시간을 고려하여 setTimeout 사용
- 컨텐츠 변경 시마다 높이 재계산
- 최소 높이 설정으로 빈 에디터도 적절한 크기 유지

## ConsultantEditPanel 탭별 버튼 크기 문제 해결

### 문제점
- 수납일정(PaymentSchedulePanel)과 종료시기(TreatmentSchedulePanel) 탭에서만 Checkup3TopBar의 계약서 전송/저장 버튼이 크게 보이는 문제
- 다른 탭에서는 정상적인 크기로 표시됨

### 원인
- ConsultantEditPanel.jsx에 있는 전역 `.k-button` 스타일이 모든 버튼에 영향을 미침
- PaymentSchedulePanel과 TreatmentSchedulePanel의 내부 버튼 스타일과 충돌

### 해결 방법

#### 1. ConsultantEditPanel의 전역 k-button 스타일을 구체적으로 변경
```css
/* 변경 전 */
.k-button {
  transition: all 0.2s ease;
  border-radius: 6px;
}

/* 변경 후 */
.consultant-panel-container .k-button {
  transition: all 0.2s ease;
  border-radius: 6px;
}
```

#### 2. PaymentSchedulePanel의 모달 버튼 스타일 범위 제한
```css
/* 변경 전 */
.payment-modal-footer .k-button {
  padding: 10px 20px;
  font-size: 14px;
}

/* 변경 후 */
.payment-schedule-card .payment-modal-footer .k-button {
  padding: 10px 20px;
  font-size: 14px;
}
```

#### 3. Checkup3TopBar의 action-button에 !important 추가
```css
.action-button {
  padding: 8px 20px !important;
  font-size: 14px !important;
  /* ... */
}
```

### 관련 파일
- `/src/components/report3/ConsultantEditPanel.jsx` (line 1720-1731)
- `/src/components/report3/consultant-edit/PaymentSchedulePanel.jsx` (line 1169-1175)
- `/src/components/report3/Checkup3TopBar.jsx` (line 1879-1896)

# important-instruction-reminders
Do what has been asked; nothing more, nothing less.
NEVER create files unless they're absolutely necessary for achieving your goal.
ALWAYS prefer editing an existing file to creating a new one.
NEVER proactively create documentation files (*.md) or README files. Only create documentation files if explicitly requested by the User.