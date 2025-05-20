# 의료기관 관리 시스템 구조 분석

## 컴포넌트 구조

### 1. 계층별 구조

#### 페이지 컴포넌트
- **Hospital.jsx**: 의료기관 관련 정보를 탭 형식으로 보여주는 페이지
- **Management.jsx**: 전반적인 관리 기능을 제공하는 페이지
- **HospitalManagement.jsx**: 의료기관 관리를 위한 메인 페이지

#### 관리자 전용 페이지 컴포넌트
- **Admin/HospitalManage.jsx**: 관리자용 의료기관 관리 페이지
- **Admin/Members.jsx**: 관리자용 모든 멤버 관리 페이지
- **Admin/Patients.jsx**: 관리자용 환자 관리 페이지

#### 기능별 컴포넌트
- **MemberManage.jsx**: 소속 멤버 관리 기능을 담당하는 컴포넌트
- **JoinMembers.jsx**: 특정 의료기관의 멤버 관리를 위한 컴포넌트
- **MyManageHospitals.jsx**: 로그인한 사용자가 관리할 수 있는 의료기관 목록 표시

### 2. 사용자별 접근 구조

#### 일반 사용자
- **Hospital.jsx**: 전체 의료기관, 소속 의료기관 탭 접근 가능
- **Management.jsx**: 의료기관 및 소속 멤버 관리, 치료 항목 및 옵션 관리 탭 접근 가능
- **HospitalManagement.jsx**: 관리자 권한 있는 경우만 접근 가능

#### 의사 & 의료기관 관리자
- **Hospital.jsx**: 전체 의료기관, 소속 의료기관, 관리 의료기관 탭 접근 가능
- **Management.jsx**: 모든 관리 기능 접근 가능
- **HospitalManagement.jsx**: 소속 멤버 관리, 병원 소개 관리, 치료 항목 관리, 의료기관 설정 관리 등 모든 기능 접근 가능

#### 시스템 관리자
- 모든 일반 사용자 페이지 접근 가능
- **Admin/HospitalManage.jsx**: 모든 의료기관 관리 및 승인 기능
- **Admin/Members.jsx**: 시스템의 모든 사용자 관리
- **Admin/Patients.jsx**: 시스템에 등록된 모든 환자 관리

## 주요 컴포넌트 상세 분석

### MemberManage.jsx
- **역할**: 소속 멤버 관리 기능을 담당하는 컴포넌트
- **주요 기능**:
  - 의료기관에 소속된 모든 멤버 목록 표시 (가입대기 멤버 포함)
  - 멤버 상세 정보 조회
  - 가입 대기 중인 멤버 승인/거절 기능
  - 멤버 권한 변경 (관리자 권한 부여/해제)
- **특징**:
  - InlineEditGrid 컴포넌트를 사용하여 멤버 목록 표시
  - 멤버 상태에 따라 다른 스타일의 배지 표시
  - 자신(로그인한 사용자)은 목록에서 제외

### JoinMembers.jsx
- **역할**: MemberManage와 유사하나 특정 의료기관의 멤버 관리를 위한 컴포넌트
- **주요 기능**:
  - 특정 의료기관(hospitalId)에 소속된 멤버 목록 표시
  - 멤버 상세 정보 조회
  - 가입 대기 중인 멤버 승인/거절 기능
  - 멤버 권한 변경 기능
- **특징**:
  - DetailGrid 컴포넌트 사용
  - props로 받은 hospitalId를 기반으로 멤버 정보 조회
  - MemberManage와 기능적으로 유사하나 재사용 가능한 형태로 설계됨

### MyManageHospitals.jsx
- **역할**: 로그인한 사용자가 관리할 수 있는 의료기관 목록 표시
- **주요 기능**:
  - 관리 중인 의료기관 목록 표시
  - 각 의료기관의 상세 정보 및 소속 멤버 관리
  - 가입 대기 중인 멤버 수 표시 (강조 표시)
- **특징**:
  - DetailGrid 컴포넌트를 사용하여 의료기관 목록 표시
  - 상세 보기에서 JoinMembers 컴포넌트를 활용해 해당 의료기관의 멤버 관리
  - 가입 대기 수가 있는 경우 시각적으로 강조 표시

### HospitalManagement.jsx
- **역할**: 의료기관 관리를 위한 메인 페이지
- **주요 기능**:
  - 소속 멤버 관리, 병원 소개 관리, 치료 항목 관리, 의료기관 설정 관리 탭 제공
  - 관리자 권한 확인 (selectHospitalIsAdmin)
  - 권한이 없을 경우 적절한 에러 메시지 표시
- **특징**:
  - TabStrip 컴포넌트로 여러 관리 기능 통합
  - 사용자 권한에 따라 접근 제어
  - PageHeader 컴포넌트로 현재 선택된 병원 표시

### Hospital.jsx
- **역할**: 의료기관 관련 정보를 탭 형식으로 보여주는 페이지
- **주요 기능**:
  - 전체 의료기관, 소속 의료기관, 관리 의료기관 탭 제공
  - 사용자 권한에 따라 탭 표시 여부 결정
- **특징**:
  - loginInfo의 member_type에 따라 관리 의료기관 탭 접근 제어
  - TabStrip 컴포넌트로 여러 의료기관 목록 통합

### Management.jsx
- **역할**: 전반적인 관리 기능을 제공하는 페이지
- **주요 기능**:
  - 의료기관 및 소속 멤버 관리, 치료 항목 및 옵션 관리 탭 제공
  - MyManageHospitals 컴포넌트를 통해 병원 관리 기능 제공
- **특징**:
  - 로그인 사용자 유형에 따라 전체 페이지 렌더링 여부 결정
  - TabStrip 사용하여 관리 기능을 탭으로 분리

### HospitalManage.jsx (Admin 페이지)
- **역할**: 관리자용 의료기관 관리 페이지
- **주요 기능**:
  - 모든 의료기관 목록 및 상세 정보 조회
  - 의료기관 승인 기능
  - 의료기관과 등록자 상세 정보 표시
- **특징**:
  - 등록 대기중인 의료기관 승인 기능
  - 상태에 따른 시각적 표시 (BadgeSpan 사용)
  - 의료기관과 등록자(dentist) 정보를 함께 표시

### Members.jsx (Admin 페이지)
- **역할**: 관리자용 모든 멤버 관리 페이지
- **주요 기능**:
  - 시스템의 모든 사용자 목록 조회
  - 사용자 상세 정보 조회 (개인정보, 라이센스 등)
- **특징**:
  - 상태에 따른 시각적 표시
  - 민감 정보 마스킹 처리 (maskingRrn)
  - 사용자 상세 정보를 상세 패널에서 표시

### Patients.jsx (Admin 페이지)
- **역할**: 관리자용 환자 관리 페이지
- **주요 기능**:
  - 시스템에 등록된 모든 환자 목록 조회
- **특징**:
  - 간단한 환자 정보만 표시 (이름, 이메일, 폰번호, 가입일)
  - 상세 컴포넌트 없음 (detailComponent={null})

## 컴포넌트 간 관계 및 데이터 흐름

### 컴포넌트 재사용
- Hospital.jsx와 Management.jsx에서 모두 MyManageHospitals 컴포넌트 사용
- HospitalManagement.jsx에서는 MemberManage 컴포넌트 사용
- MyManageHospitals 상세 보기에서 JoinMembers 컴포넌트 사용

### 권한 관리
- 일반 페이지: member_type으로 접근 제어 ("A", "O", "D" 등)
- HospitalManagement: selectHospitalIsAdmin으로 관리자 권한 확인
- 관리자 페이지: 별도 경로(/admin)로 분리

### 상태 관리
- useLoginInfoStore: 로그인 사용자 정보
- useSelectHospitalStore, useSelectHospitalIdStore: 선택된 의료기관 정보
- useSelectHospitalIsAdminStore: 선택된 의료기관에 대한 관리자 권한
- useManageHospitalStore: 관리 중인 의료기관 목록

## 개선 가능한 점

### 코드 중복
- MemberManage.jsx와 JoinMembers.jsx의 기능 중복
- 상태 표시나 뱃지 스타일링 로직 중복
- 유사한 스타일링과 UI 패턴이 여러 페이지에 반복

### 권한 관리 일관성
- 일부는 member_type으로, 일부는 selectHospitalIsAdmin으로 권한 확인
- 권한 체크 로직 통합 필요

### 컴포넌트 구조
- 관리 기능이 여러 페이지에 분산
- 병원 관리 기능이 Hospital.jsx, Management.jsx, HospitalManagement.jsx 등에 중복

### 반응형 디자인
- 고정 너비 값 사용으로 다양한 화면 크기에서 최적화 필요
- 모바일 환경 대응 필요

### 컴포넌트 추상화
- 공통 UI 요소(카드, 배지, 상태 표시 등)의 추상화 필요
- 그리드 컴포넌트의 일관된 사용 