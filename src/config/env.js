// 환경별 설정 관리
const getEnvConfig = () => {
  const env = process.env.REACT_APP_ENV || 'development';
  
  const configs = {
    development: {
      API_BASE_URL: process.env.REACT_APP_BACK_END_API_URL || 'http://localhost:3001',
    },
    staging: {
      API_BASE_URL: process.env.REACT_APP_BACK_END_API_URL || 'https://staging-api.homeden.com',
    },
    production: {
      API_BASE_URL: process.env.REACT_APP_BACK_END_API_URL || 'https://api.homeden.com',
    }
  };

  return configs[env] || configs.development;
};

export const config = getEnvConfig();
export default config; 