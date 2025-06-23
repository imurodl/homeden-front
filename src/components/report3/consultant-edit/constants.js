/**
 * 상담 편집 관련 상수 정의
 *-------------------------------------------------------------------------------------------
 * ConsultantEditPanel에서 사용되는 상수들
 *-------------------------------------------------------------------------------------------
 */

export const PANEL_STYLES = {
  leftPanel: {
    flex: '0 0 40%',
    maxWidth: '40%',
    minWidth: '500px',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#f9fafb',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    marginRight: '12px',
    height: '100%',
    border: '1px solid #e5e7eb'
  },
  rightPanel: {
    flex: '1 1 60%',
    display: 'flex',
    height: '100%',
    gap: '12px',
    minWidth: 0,
    overflow: 'hidden'
  }
};

export const GRID_COLUMNS = {
  paymentSchedule: [
    {
      field: "seq",
      title: "회차",
      width: "60px",
      editable: false,
      filterable: false,
      sortable: true,
      columnMenu: false,
    },
    {
      field: "payment_date",
      title: "날짜",
      width: "120px",
      editor: "date",
      editable: true,
      filterable: false,
      sortable: true,
      columnMenu: false,
    },
    {
      field: "total_price",
      title: "수납예정금액",
      width: "130px",
      editor: "numeric",
      editable: true,
      filterable: false,
      sortable: true,
      columnMenu: false,
    },
    {
      field: "payment_status",
      title: "수납여부",
      width: "80px",
      editable: true,
      filterable: false,
      sortable: true,
      columnMenu: false,
    },
    {
      field: "memo",
      title: "메모",
      width: "200px",
      editable: true,
      filterable: false,
      sortable: false,
      columnMenu: false,
    }
  ],
  treatmentSchedule: [
    {
      field: "seq",
      title: "회차",
      width: "60px",
      editable: false,
      filterable: false,
      sortable: true,
      columnMenu: false,
    },
    {
      field: "step",
      title: "진료일정",
      width: "200px",
      editable: true,
      filterable: false,
      sortable: false,
      columnMenu: false,
    },
    {
      field: "memo",
      title: "메모",
      width: "200px",
      editable: true,
      filterable: false,
      sortable: false,
      columnMenu: false,
    }
  ]
};

export const INITIAL_PAYMENT_ITEM = {
  seq: 1,
  payment_date: new Date(),
  total_price: 0,
  payment_status: 0,
  memo: "",
};

export const INITIAL_TREATMENT_ITEM = {
  seq: 1,
  step: "",
  memo: "",
};