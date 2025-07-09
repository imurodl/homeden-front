/**
 * ConsultationDetail 페이지 스타일 정의
 * Kendo React 컴포넌트와 호환되는 인라인 스타일 객체
 */

export const styles = {
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
    border: 'none',
    marginBottom: '24px',
    overflow: 'hidden'
  },
  cardHeader: {
    padding: '24px 28px',
    borderBottom: '1px solid #f3f4f6',
    backgroundColor: '#fafbfc',
    borderRadius: '16px 16px 0 0'
  },
  cardTitle: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#111827',
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    letterSpacing: '-0.025em'
  },
  cardBody: {
    padding: '28px'
  },
  section: {
    backgroundColor: '#f9fafb',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '24px',
    border: '1px solid #f3f4f6',
    transition: 'all 0.3s ease',
    '&:hover': {
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
    }
  },
  sectionTitle: {
    fontSize: '1.125rem',
    fontWeight: '700',
    color: '#111827',
    marginBottom: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    letterSpacing: '-0.025em'
  },
  formLabel: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: '8px',
    letterSpacing: '-0.01em'
  },
  input: {
    width: '100%',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '10px 14px',
    fontSize: '0.875rem',
    transition: 'all 0.2s ease',
    backgroundColor: '#ffffff',
    height: '42px',
    '&:focus': {
      borderColor: '#6366f1',
      boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.1)',
      outline: 'none'
    },
    '&:hover': {
      borderColor: '#d1d5db'
    }
  },
  button: {
    primary: {
      backgroundColor: '#6366f1',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      padding: '10px 20px',
      fontSize: '0.875rem',
      fontWeight: '600',
      transition: 'all 0.2s ease',
      boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
      '&:hover': {
        backgroundColor: '#4f46e5',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
      }
    },
    secondary: {
      backgroundColor: '#ffffff',
      color: '#374151',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      padding: '10px 20px',
      fontSize: '0.875rem',
      fontWeight: '600',
      transition: 'all 0.2s ease',
      '&:hover': {
        backgroundColor: '#f9fafb',
        borderColor: '#d1d5db'
      }
    }
  },
  grid: {
    header: {
      backgroundColor: '#f9fafb',
      color: '#374151',
      fontWeight: '700',
      fontSize: '0.875rem',
      padding: '14px 20px',
      borderBottom: '2px solid #e5e7eb',
      letterSpacing: '-0.01em'
    },
    cell: {
      padding: '14px 20px',
      fontSize: '0.875rem',
      color: '#111827'
    },
    row: {
      transition: 'background-color 0.2s ease',
      borderBottom: '1px solid #f3f4f6',
      '&:hover': {
        backgroundColor: '#f9fafb'
      }
    }
  },
  status: {
    success: {
      backgroundColor: '#d1fae5',
      color: '#065f46',
      padding: '4px 12px',
      borderRadius: '6px',
      fontSize: '0.75rem',
      fontWeight: '600'
    },
    warning: {
      backgroundColor: '#fed7aa',
      color: '#92400e',
      padding: '4px 12px',
      borderRadius: '6px',
      fontSize: '0.75rem',
      fontWeight: '600'
    },
    error: {
      backgroundColor: '#fee2e2',
      color: '#991b1b',
      padding: '4px 12px',
      borderRadius: '6px',
      fontSize: '0.75rem',
      fontWeight: '600'
    }
  },
  actionButton: {
    base: {
      padding: '8px 16px',
      fontSize: '0.875rem',
      fontWeight: '600',
      borderRadius: '8px',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      transition: 'all 0.2s ease',
      border: 'none',
      cursor: 'pointer'
    },
    edit: {
      backgroundColor: '#e0e7ff',
      color: '#4f46e5',
      '&:hover': {
        backgroundColor: '#c7d2fe',
        transform: 'translateY(-1px)'
      }
    },
    delete: {
      backgroundColor: '#fee2e2',
      color: '#dc2626',
      '&:hover': {
        backgroundColor: '#fecaca',
        transform: 'translateY(-1px)'
      }
    },
    message: {
      backgroundColor: '#d1fae5',
      color: '#059669',
      '&:hover': {
        backgroundColor: '#a7f3d0',
        transform: 'translateY(-1px)'
      }
    }
  },
  contactRecord: {
    container: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      border: '1px solid #e5e7eb',
      padding: '20px',
      marginBottom: '16px',
      transition: 'all 0.3s ease',
      '&:hover': {
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
        borderColor: '#d1d5db'
      }
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '20px',
      paddingBottom: '16px',
      borderBottom: '1px solid #f3f4f6'
    },
    title: {
      fontSize: '1.125rem',
      fontWeight: '700',
      color: '#111827',
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      letterSpacing: '-0.025em'
    },
    toggleButton: {
      color: '#6366f1',
      backgroundColor: 'transparent',
      border: 'none',
      padding: '6px 12px',
      borderRadius: '6px',
      fontSize: '0.875rem',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      '&:hover': {
        backgroundColor: '#ede9fe',
        color: '#4f46e5'
      }
    },
    formGroup: {
      marginBottom: '0',
      display: 'flex',
      flexDirection: 'column',
      height: '100%'
    },
    label: {
      fontSize: '0.875rem',
      fontWeight: '600',
      color: '#6b7280',
      marginBottom: '8px',
      display: 'block',
      letterSpacing: '-0.01em'
    },
    input: {
      width: '100%',
      padding: '10px 14px',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '0.875rem',
      transition: 'all 0.2s ease',
      backgroundColor: '#ffffff',
      height: '42px',
      display: 'flex',
      alignItems: 'center',
      '&:focus': {
        borderColor: '#6366f1',
        boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.1)',
        outline: 'none'
      },
      '&:hover': {
        borderColor: '#d1d5db'
      }
    },
    addButton: {
      backgroundColor: '#ede9fe',
      color: '#6366f1',
      border: 'none',
      padding: '10px 20px',
      borderRadius: '8px',
      fontSize: '0.875rem',
      fontWeight: '600',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      '&:hover': {
        backgroundColor: '#ddd6fe',
        color: '#4f46e5',
        transform: 'translateY(-1px)'
      }
    },
    removeButton: {
      backgroundColor: '#fee2e2',
      color: '#dc2626',
      border: 'none',
      padding: '8px 16px',
      borderRadius: '8px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      fontSize: '0.875rem',
      fontWeight: '600',
      '&:hover': {
        backgroundColor: '#fecaca',
        transform: 'translateY(-1px)'
      }
    }
  }
};

export default styles;