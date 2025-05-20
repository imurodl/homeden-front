/**
 * SignUp
 *-------------------------------------------------------------------------------------------
 * SignUp 페이지
 * 멤버타입별 회원가입 페이지
 * 멤버타입에 따라 가입 단계 변경
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { Grid, GridColumn as Column, GridToolbar } from '@progress/kendo-react-grid';
import { Button } from '@progress/kendo-react-buttons';
import { Card, CardBody, CardTitle, CardSubtitle, CardActions } from '@progress/kendo-react-layout';
import { ListView, ListViewHeader, ListViewFooter } from '@progress/kendo-react-listview';
import { Input, TextArea } from '@progress/kendo-react-inputs';

// 샘플 그리드 데이터
const gridData = [
  { id: 1, name: '홍길동', age: 35, status: '활성', type: '관리자' },
  { id: 2, name: '김철수', age: 29, status: '대기', type: '사용자' },
  { id: 3, name: '이영희', age: 42, status: '비활성', type: '관리자' },
  { id: 4, name: '박민준', age: 31, status: '활성', type: '사용자' },
  { id: 5, name: '정수진', age: 27, status: '대기', type: '사용자' }
];

// 샘플 리스트 데이터
const listData = [
  { id: 1, title: '신규 환자 등록', date: '2023-06-15', priority: '높음' },
  { id: 2, title: '예약 확인 요청', date: '2023-06-16', priority: '중간' },
  { id: 3, title: '검진 결과 업로드', date: '2023-06-17', priority: '낮음' }
];

// 상태 배지 스타일 정의
const statusColors = {
  '활성': { backgroundColor: '#e8f5e9', color: '#388e3c', boxShadow: '0 2px 4px rgba(56, 142, 60, 0.15)', border: '1px solid #c8e6c9' },
  '대기': { backgroundColor: '#fff3e0', color: '#f57c00', boxShadow: '0 2px 4px rgba(245, 124, 0, 0.15)', border: '1px solid #ffe0b2' },
  '비활성': { backgroundColor: '#ffebee', color: '#d32f2f', boxShadow: '0 2px 4px rgba(211, 47, 47, 0.15)', border: '1px solid #ffcdd2' }
};

const ListItem = (props) => {
  const { dataItem } = props;
  const priorityColors = {
    '높음': { backgroundColor: '#ffebee', color: '#d32f2f' },
    '중간': { backgroundColor: '#fff3e0', color: '#f57c00' },
    '낮음': { backgroundColor: '#e8f5e9', color: '#388e3c' }
  };

  return (
    <div className="k-listview-item p-3">
      <div className="d-flex justify-content-between align-items-center">
        <h3 style={{ margin: 0, fontSize: '16px' }}>{dataItem.title}</h3>
        <span className="BadgeSpan" style={priorityColors[dataItem.priority]}>{dataItem.priority}</span>
      </div>
      <div className="text-muted mt-2">{dataItem.date}</div>
    </div>
  );
};

// 명령 버튼 셀 컴포넌트
const CommandCell = (props) => {
  return (
    <td className="k-command-cell">
      <div className="command-buttons-container">
        <Button className="action-button" style={{
          backgroundColor: '#e3f2fd',
          color: '#1565c0',
          border: 'none',
          boxShadow: '0 2px 5px rgba(21, 101, 192, 0.15)',
          fontWeight: '600'
        }}>
          <span className="button-icon">✏️</span> 수정
        </Button>
        <Button className="action-button" style={{
          backgroundColor: '#ffebee',
          color: '#c62828',
          border: 'none',
          boxShadow: '0 2px 5px rgba(198, 40, 40, 0.15)',
          fontWeight: '600'
        }}>
          <span className="button-icon">🗑️</span> 삭제
        </Button>
      </div>
    </td>
  );
};

// 상태 셀 컴포넌트
const StatusCell = (props) => {
  const { dataItem } = props;
  return (
    <td style={{textAlign: 'center'}}>
      <span className="BadgeSpan" style={statusColors[dataItem.status]}>
        {dataItem.status}
      </span>
    </td>
  );
};

export const Test = () => {
  return (
    <div className="container p-4">
      <h1 className="mb-4">홈덴 디자인 시스템 테스트</h1>
      
      <h2 className="mt-5 mb-3">페이지 레이아웃 및 섹션 디자인</h2>
      <div className="content-page-container">
        <div className="intro-header">
          <h3 className="intro-title">페이지 인트로 헤더 스타일</h3>
          <p className="intro-description">
            이 부분은 페이지 상단에 위치하는 인트로 헤더 영역입니다. 페이지의 목적과 간략한 사용 방법을 안내하는 역할을 합니다.
            최대 2-3줄 정도의 간결한 설명을 추가하는 것이 좋습니다.
          </p>
        </div>
        
        <div className="section-container">
          <h3 className="section-header">섹션 컨테이너 제목</h3>
          <div className="section-content">
            <p>섹션 내용은 여기에 들어갑니다. 이 부분은 주로 폼, 그리드, 카드 등 다양한 컴포넌트를 포함할 수 있습니다.</p>
            
            <div className="flex-row mt-4">
              <div className="flex-column">
                <h4 className="mb-3">좌측 내용</h4>
                <Input placeholder="입력 필드 예시" />
                <TextArea className="mt-3" placeholder="텍스트 영역 예시" rows={3} />
              </div>
              
              <div className="flex-column">
                <h4 className="mb-3">우측 내용</h4>
                <div className="notice-container">
                  <h5 className="notice-title">알림 예시</h5>
                  <p>여기에 알림 내용이 들어갑니다.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="section-container">
          <h3 className="section-header">관련 항목</h3>
          <div className="section-content">
            <div className="flex-row">
              <div className="flex-column">
                <Button className="w-100">버튼 예시 1</Button>
              </div>
              <div className="flex-column">
                <Button className="w-100" themeColor="info">버튼 예시 2</Button>
              </div>
              <div className="flex-column">
                <Button className="w-100" themeColor="success">버튼 예시 3</Button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <h2 className="mt-5 mb-3">표 (Grid) 컴포넌트</h2>
      <Grid
        className="modern-table"
        data={gridData}
        style={{ height: '400px' }}
      >
        <Column field="id" title="ID" width="70px" />
        <Column field="name" title="이름" width="120px" />
        <Column field="age" title="나이" width="100px" />
        <Column field="status" title="상태" width="120px" cell={StatusCell} />
        <Column field="type" title="유형" width="120px" />
        <Column width="200px" cell={CommandCell} />
      </Grid>
      
      <h2 className="mt-5 mb-3">게시판 (ListView) 컴포넌트</h2>
      <div className="row">
        <div className="col-md-6">
          <ListView
            data={listData}
            item={ListItem}
            header={() => (
              <ListViewHeader className="p-3">
                <h3 style={{ margin: 0 }}>업무 목록</h3>
              </ListViewHeader>
            )}
            footer={() => (
              <ListViewFooter className="p-3">
                <Button themeColor="primary">더 보기</Button>
              </ListViewFooter>
            )}
          />
        </div>
        
        <div className="col-md-6">
          <Card>
            <CardBody>
              <CardTitle>카드 제목</CardTitle>
              <CardSubtitle>부제목</CardSubtitle>
              <p className="mt-3">
                카드 컴포넌트의 내용입니다. 다양한 정보를 표시하는데 사용할 수 있습니다.
              </p>
              <CardActions>
                <Button themeColor="primary">확인</Button>
                <Button themeColor="secondary">취소</Button>
              </CardActions>
            </CardBody>
          </Card>
        </div>
      </div>
      
      <h2 className="mt-5 mb-3">버튼 컴포넌트</h2>
      <div className="d-flex flex-wrap gap-2">
        <Button themeColor="primary">기본 버튼</Button>
        <Button themeColor="secondary">보조 버튼</Button>
        <Button themeColor="error">오류 버튼</Button>
        <Button themeColor="warning">경고 버튼</Button>
        <Button themeColor="info">정보 버튼</Button>
        <Button themeColor="success">성공 버튼</Button>
        <Button fillMode="outline" themeColor="primary">아웃라인 버튼</Button>
      </div>
      
      <h2 className="mt-5 mb-3">디자인 가이드</h2>
      <div className="section-container">
        <h3 className="section-header">스타일 가이드 사용 방법</h3>
        <div className="section-content">
          <div className="notice-container mb-4">
            <h3 className="notice-title">페이지 레이아웃 구성</h3>
            <ul className="notice-list">
              <li><code>content-page-container</code> - 전체 페이지 컨테이너</li>
              <li><code>intro-header</code> - 페이지 상단 소개 영역</li>
              <li><code>section-container</code> - 각 섹션을 위한 컨테이너</li>
              <li><code>section-header</code> - 섹션 제목 영역</li>
              <li><code>section-content</code> - 섹션 내용 영역</li>
              <li><code>flex-row</code> 및 <code>flex-column</code> - 행/열 레이아웃</li>
            </ul>
          </div>
          
          <div className="notice-container">
            <h3 className="notice-title">모던 테이블 사용 방법</h3>
            <ul className="notice-list">
              <li>Grid 컴포넌트에 <code>className="modern-table"</code> 추가</li>
              <li>상태 표시에는 <code>BadgeSpan</code> 클래스를 사용하세요</li>
              <li>명령 버튼은 <code>command-buttons-container</code>와 <code>action-button</code> 클래스를 활용</li>
              <li>그라데이션 헤더와 짝수 행 색상 구분이 자동으로 적용됩니다</li>
              <li>행 호버 시 자연스러운 애니메이션과 그림자 효과가 적용됩니다</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}