/**
 * PatientCRM 페이지 스타일 정의
 * ConsultationDetail 스타일을 참고하여 통일성 있는 디자인 적용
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
  
  pageHeader: {
    padding: '24px 28px',
    borderBottom: '1px solid #f3f4f6',
    backgroundColor: '#fafbfc',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  
  pageTitle: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#111827',
    margin: 0,
    letterSpacing: '-0.025em'
  },
  
  filterSection: {
    backgroundColor: '#f9fafb',
    borderRadius: '12px',
    padding: '20px',
    marginBottom: '20px',
    border: '1px solid #f3f4f6',
    transition: 'all 0.3s ease',
    '&:hover': {
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
    }
  },
  
  statsSection: {
    backgroundColor: '#f9fafb',
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '16px',
    border: '1px solid #f3f4f6'
  },
  
  statsCard: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '20px',
    textAlign: 'center',
    border: '1px solid #e5e7eb',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
    '&:hover': {
      transform: 'translateY(-4px)',
      boxShadow: '0 10px 20px -5px rgba(0, 0, 0, 0.1)'
    }
  },
  
  statsIcon: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 12px',
    fontSize: '24px'
  },
  
  statsTitle: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: '4px'
  },
  
  statsCount: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#111827',
    lineHeight: '1.2'
  },
  
  statsDescription: {
    fontSize: '0.75rem',
    color: '#9ca3af',
    marginTop: '4px'
  },
  
  tableSection: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '0',
    border: '1px solid #e5e7eb',
    overflow: 'hidden'
  },
  
  tableHeader: {
    padding: '20px 24px',
    borderBottom: '1px solid #f3f4f6',
    backgroundColor: '#fafbfc',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  
  tableTitle: {
    fontSize: '1.125rem',
    fontWeight: '700',
    color: '#111827',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    margin: 0,
    letterSpacing: '-0.025em'
  },
  
  tableBadge: {
    backgroundColor: '#e0e7ff',
    color: '#4f46e5',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '0.875rem',
    fontWeight: '600'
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
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      '&:hover': {
        backgroundColor: '#4f46e5',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        transform: 'translateY(-1px)'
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
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      '&:hover': {
        backgroundColor: '#f9fafb',
        borderColor: '#d1d5db'
      }
    },
    small: {
      padding: '6px 12px',
      fontSize: '0.75rem'
    }
  },
  
  grid: {
    container: {
      height: '500px',
      border: 'none',
      borderRadius: '0 0 12px 12px',
      overflow: 'hidden'
    },
    toolbar: {
      backgroundColor: '#f9fafb',
      borderBottom: '1px solid #e5e7eb',
      padding: '12px 24px',
      fontSize: '0.875rem',
      color: '#6b7280'
    },
    header: {
      backgroundColor: '#f9fafb',
      color: '#374151',
      fontWeight: '700',
      fontSize: '0.875rem',
      padding: '14px 20px',
      borderBottom: '2px solid #e5e7eb',
      letterSpacing: '-0.01em',
      textAlign: 'left'
    },
    cell: {
      padding: '14px 20px',
      fontSize: '0.875rem',
      color: '#111827',
      verticalAlign: 'middle'
    },
    row: {
      transition: 'background-color 0.2s ease',
      borderBottom: '1px solid #f3f4f6',
      '&:hover': {
        backgroundColor: '#f9fafb'
      },
      '&:nth-child(even)': {
        backgroundColor: '#fafbfc'
      }
    }
  },
  
  actionButton: {
    base: {
      padding: '6px 12px',
      fontSize: '0.75rem',
      fontWeight: '600',
      borderRadius: '6px',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      transition: 'all 0.2s ease',
      border: 'none',
      cursor: 'pointer'
    },
    detail: {
      backgroundColor: '#e0e7ff',
      color: '#4f46e5',
      '&:hover': {
        backgroundColor: '#c7d2fe',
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
    },
    consultation: {
      backgroundColor: '#fef3c7',
      color: '#d97706',
      '&:hover': {
        backgroundColor: '#fde68a',
        transform: 'translateY(-1px)'
      }
    }
  },
  
  filter: {
    container: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '16px'
    },
    title: {
      fontSize: '1rem',
      fontWeight: '600',
      color: '#111827',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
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
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      '&:hover': {
        backgroundColor: '#ede9fe',
        color: '#4f46e5'
      }
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '12px',
      marginBottom: '16px'
    },
    group: {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px'
    },
    label: {
      fontSize: '0.75rem',
      fontWeight: '600',
      color: '#6b7280',
      marginBottom: '4px',
      letterSpacing: '-0.01em'
    },
    input: {
      width: '100%',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      padding: '8px 12px',
      fontSize: '0.875rem',
      transition: 'all 0.2s ease',
      backgroundColor: '#ffffff',
      height: '38px',
      '&:focus': {
        borderColor: '#6366f1',
        boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.1)',
        outline: 'none'
      },
      '&:hover': {
        borderColor: '#d1d5db'
      }
    },
    checkbox: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      cursor: 'pointer',
      fontSize: '0.875rem',
      color: '#374151',
      '&:hover': {
        color: '#111827'
      }
    },
    tag: {
      backgroundColor: '#e0e7ff',
      color: '#4f46e5',
      padding: '4px 12px',
      borderRadius: '16px',
      fontSize: '0.75rem',
      fontWeight: '600',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      transition: 'all 0.2s ease',
      '&:hover': {
        backgroundColor: '#c7d2fe'
      }
    },
    tagRemove: {
      cursor: 'pointer',
      marginLeft: '4px',
      fontSize: '0.875rem',
      lineHeight: '1',
      '&:hover': {
        color: '#1e40af'
      }
    }
  },
  
  icon: {
    small: {
      width: '16px',
      height: '16px'
    },
    medium: {
      width: '20px',
      height: '20px'
    },
    large: {
      width: '24px',
      height: '24px'
    }
  },
  
  colors: {
    primary: '#6366f1',
    primaryHover: '#4f46e5',
    success: '#10b981',
    successLight: '#d1fae5',
    warning: '#f59e0b',
    warningLight: '#fef3c7',
    error: '#ef4444',
    errorLight: '#fee2e2',
    info: '#3b82f6',
    infoLight: '#dbeafe',
    gray: {
      50: '#f9fafb',
      100: '#f3f4f6',
      200: '#e5e7eb',
      300: '#d1d5db',
      400: '#9ca3af',
      500: '#6b7280',
      600: '#4b5563',
      700: '#374151',
      800: '#1f2937',
      900: '#111827'
    }
  }
};

export default styles;