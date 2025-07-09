# HomeDen Front 프로젝트 가이드

## 프로젝트 개요
- React 기반 치과 병원 관리 시스템 프론트엔드
- Kendo UI React 컴포넌트 라이브러리 사용
- 다국어 지원 (ko-KR, en-US)

## 기술 스택
- **React**: 19.1.0
- **React Router**: 7.5.3
- **상태 관리**: Zustand 5.0.4
- **API 통신**: Axios 1.9.0, @tanstack/react-query 5.75.2
- **UI 라이브러리**: Kendo React 10.2.0
- **상태 머신**: XState 5.19.2
- **인증**: JWT (jwt-decode 4.0.0)
- **스타일링**: SASS 1.87.0
- **빌드 도구**: React Scripts 5.0.1

## 프로젝트 구조
```
src/
├── components/        # 재사용 가능한 컴포넌트
│   ├── common/       # 공통 컴포넌트
│   └── report3/      # 리포트3 관련 컴포넌트
├── config/           # 환경 설정
├── data/             # 상수 및 정적 데이터
├── libs/             # 유틸리티 및 라이브러리
│   ├── apis/         # API 관련 함수
│   ├── machines/     # XState 상태 머신
│   ├── stores/       # Zustand 스토어
│   ├── utils/        # 공통 유틸리티
│   └── validators/   # 입력 검증 함수
├── messages/         # 다국어 메시지
└── pages/           # 페이지 컴포넌트
```

## 인증 및 보안 패턴

### JWT 토큰 관리
```javascript
// 토큰 저장 위치
localStorage.setItem('HOMEDEN_ACCESS_TOKEN', token);

// 토큰 자동 갱신 (만료 1분 전)
const checkTokenExpired = async (config) => {
  const accessToken = localStorage.getItem('HOMEDEN_ACCESS_TOKEN');
  if (accessToken) {
    const decodedToken = jwtDecode(accessToken);
    const expTime = decodedToken?.exp - (1*60); // 1분 전
    const currentTime = Date.now()/1000;
    
    if (decodedToken?.exp !== undefined && expTime < currentTime) {
      // 토큰 갱신 로직
    }
  }
};
```

### 인증 흐름
1. 로그인 시 JWT 토큰 발급
2. Axios interceptor를 통한 자동 토큰 첨부
3. 토큰 만료 시 자동 갱신 또는 로그인 페이지 리다이렉트
4. ConfigProvider에서 전역 로그인 상태 관리

### 에러 코드 처리
- `0000`: 성공
- `CX1002`: 인증 실패 (UNAUTHORIZED)
- `CM1100`: 토큰 만료 (EXPIRED_ACCESS)

## 상태 관리 패턴

### Zustand 스토어 구조
```javascript
// 로그인 정보 스토어
export const useLoginInfoStore = create(set => ({
  loginInfo: null,
  setLoginInfo: (info) => set({ loginInfo: info })
}));

// 병원 선택 스토어
export const useSelectHospitalStore = create(set => ({
  selectHospital: null,
  setSelectHospital: (data) => set({ selectHospital: data })
}));
```

### 스토어 사용 규칙
- 전역 상태만 스토어에 저장
- 컴포넌트 로컬 상태는 useState 사용
- 스토어는 `useStores.js`에 집중 관리

## API 통신 패턴

### React Query 사용
```javascript
// GET 요청
export const useGet = (sUrl, aQueryKey, iPollingTime, bEnable, iRetry) => {
  return useQuery({
    queryFn: () => apiGet(sUrl),
    queryKey: aQueryKey,
    refetchInterval: iPollingTime,
    enabled: bEnable,
    retry: iRetry
  });
};

// POST 요청
export const usePost = (aMutationKey, aExtKey, iRetry, onSuccess, onError) => {
  return useMutation({
    mutationFn: (input) => apiPost(input),
    mutationKey: aMutationKey.concat(aExtKey),
    retry: iRetry??0,
    onSuccess,
    onError
  });
};
```

### API 함수 명명 규칙
- `use` 접두사 사용 (React Hook 규칙)
- HTTP 메서드명 사용: useGet, usePost, usePut, useDelete
- 파라미터 타입 표시: s(string), a(array), i(integer), b(boolean)

## UI 패턴 및 컴포넌트 규칙

### 컴포넌트 명명 규칙
- PascalCase 사용
- 기능을 명확히 나타내는 이름 사용
- 공통 컴포넌트는 `components/common/` 디렉토리에 배치

### Kendo UI 컴포넌트 사용
```javascript
// 폼 컴포넌트 예시
<Form
  initialValues={{ account: '', password: '' }}
  onSubmitClick={handleSubmit}
  render={formRenderProps => (
    <FormElement>
      <Field name="account" component={FormInput} label="이메일" />
      <Field name="password" component={FormPWInput} label="비밀번호" />
    </FormElement>
  )}
/>
```

### 로딩 처리 패턴
```javascript
// 전체 화면 로딩
export const FullLoading = () => (
  <div className="loader-wrapper">
    <Loader size="large" type="converging-spinner" />
  </div>
);

// 패널 로딩
export const LoadingPanel = ({ targetRef, targetClassName }) => {
  // Portal을 사용한 로딩 오버레이
};
```

## 검증 패턴

### 입력 검증 규칙
```javascript
// 비밀번호: 최소 8자, 대소문자, 숫자, 특수문자 각 1개 이상
const passwordRegex = /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$ %^&*-]).{8,}$/;

// 이메일
const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;

// 휴대폰 번호
const phoneRegex = /^(01[016789]{1})-?[0-9]{3,4}-?[0-9]{4}$/;
```

### 검증 함수 사용
```javascript
export const passwordValidator = (value) => (passwordRegex.test(value) ? '' : 'V001');
export const emailValidator = (value) => (emailRegex.test(value) ? '' : 'V002');
export const phoneValidator = (value) => (phoneRegex.test(value) ? '' : 'V004');
export const emptyValidator = (value) => value ? '' : 'V007';
```

## 환경 설정

### 환경별 설정 관리
```javascript
const getEnvConfig = () => {
  const env = process.env.REACT_APP_ENV || 'development';
  
  const configs = {
    development: {
      API_BASE_URL: process.env.REACT_APP_BACK_END_API_URL || 'http://localhost:3001'
    },
    staging: {
      API_BASE_URL: process.env.REACT_APP_BACK_END_API_URL || 'https://staging-api.homeden.com'
    },
    production: {
      API_BASE_URL: process.env.REACT_APP_BACK_END_API_URL || 'https://api.homeden.com'
    }
  };
  
  return configs[env] || configs.development;
};
```

### 빌드 스크립트
```json
{
  "scripts": {
    "start": "react-scripts start",
    "start:staging": "REACT_APP_ENV=staging react-scripts start",
    "build": "CI=false react-scripts build",
    "build:staging": "CI=false REACT_APP_ENV=staging react-scripts build",
    "build:production": "CI=false REACT_APP_ENV=production react-scripts build"
  }
}
```

## 라우팅 구조
```javascript
// 주요 라우트
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/signin" element={<SignIn />} />
  <Route path="/signup" element={<SignUp />} />
  <Route path="/main" element={<Main />}>
    <Route path="/main/dashboard" element={<Dashboard />} />
    <Route path="/main/patients" element={<Patients />} />
    <Route path="/main/checkup3report/:reportId" element={<Checkup3Report />} />
    // ... 기타 라우트
  </Route>
</Routes>
```

## 디버깅
```javascript
// 디버그 모드 설정
localStorage.setItem("isDebug", true);

// 조건부 로깅
export const Log = (...args) => {
  if(isDebug()) {
    console.log(args);
  }
}
```

## 주요 유틸리티 함수

### 날짜 처리
```javascript
// 현재 날짜 포맷
export const getCurrentDate = (format) => formatDate(new Date(), format);

// 날짜 포맷 변환
export const getFormatDate = (date, format) => {
  return formatDate(new Date(parseDate(date, "yyyy-MM-ddTHH:mm:ss.SSSXXX")), format);
};
```

### 이미지 처리
- react-image-file-resizer를 사용한 이미지 리사이징
- S3 업로드 지원

## 테스트
- 기본 테스트 설정은 있으나 실제 테스트 코드는 미비
- React Testing Library 설정 포함

## 코딩 컨벤션
1. 함수형 컴포넌트 사용
2. React Hooks 활용
3. 비동기 처리는 async/await 사용
4. 에러 처리는 try-catch 블록 사용
5. 주석은 한글로 작성
6. 파일 상단에 컴포넌트/함수 설명 주석 추가

---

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