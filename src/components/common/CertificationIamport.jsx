import * as React from 'react';

/* 1. 가맹점 식별하기 */
const { IMP } = window;
IMP.init('imp20802380');

export const CertificationIamport = (name, phone, completeCertification) => {

	/* 2. 본인인증 데이터 정의하기 */
		const data = {
			merchant_uid: `mid_${new Date().getTime()}`,  // 주문번호
			company: 'homeden connect',                   // 회사명 또는 URL
			//carrier: 'SKT',                             // 통신사(사용자 선택)
			name: name,                                		// 이름 (입력값 변경 불가)
			phone: phone,                        	// 전화번호 (입력값 변경 불가)
		};
		console.log("입력값",data)

		function callback(response) {
			const {success,error_msg} = response;
			
			if (success) {
				if(completeCertification) {
					completeCertification(response);
				} else {
					alert('본인인증 성공');
				}
			} else {
				if(completeCertification) {
					completeCertification(response);
				} else {
					alert(`본인인증 실패: ${error_msg}`);
				}
			}
		}

		/* 4. 본인인증 창 호출하기 */
		IMP.certification(data, callback);

}