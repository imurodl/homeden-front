//비빌번호
const passwordRegex = new RegExp(/^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$ %^&*-]).{8,}$/); //최소 8자리 이상 영문 대소문자, 숫자, 특수문자가 각각 1개 이상
//이메일
const emailRegex =  new RegExp(/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/);
//IP 주소 (IPv4)
const ipAddrRegex = new RegExp(/^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/);
//숫자
const numberRegex = new RegExp(/^(\(?\+?[0-9]*\)?)?[0-9_\- \(\)]*$/);
//휴대폰번호
const phoneRegex = new RegExp(/^(01[016789]{1})-?[0-9]{3,4}-?[0-9]{4}$/);
//마스크 빈항목
const maskRegex = new RegExp(/_+/);


export const passwordValidator = (value) => (passwordRegex.test(value) ? '' : 'V001');
export const emailValidator = (value) => (emailRegex.test(value) ? '' : 'V002');
export const numberValidator = (value) => (numberRegex.test(value) ? '' : 'V003');
export const phoneValidator = (value) => (phoneRegex.test(value) ? '' : 'V004');
export const termsValidator = (value) => value ? '' : 'V005';
export const signatureValidator = (value) => value ? '' : 'V006';
export const emptyValidator = (value) => value ? '' : 'V007';
export const maskTextValidator = (value) => (!maskRegex.test(value) ? '' : 'V008');
