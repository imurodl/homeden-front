import { createMachine, assign } from 'xstate';
import { isEmptyObject } from 'libs';
import { accountInfoDef,dentistOnlyInfoDef } from 'data/defineDatas';



const otherSignUpStepsDef = [
	{
		index: 0,
		label: "환영",
		disabled: false,		// step 표시 (고정)
		isValid: undefined, 	// undefined(표시x) / true(ok아이콘) / fase(fail아이콘)
		optional: false,		// 옵션문구 표시
	},
	{
		index: 1,
		label: "1",
		disabled: false,		// step 표시 (고정)
		isValid: undefined, 	// undefined(표시x) / true(ok아이콘) / fase(fail아이콘)
		optional: false,		// 옵션문구 표시
	},
	{
		index: 2,
		label: "완료",
		disabled: false,		// step 표시 (고정)
		isValid: undefined, 	// undefined(표시x) / true(ok아이콘) / fase(fail아이콘)
		optional: false,		// 옵션문구 표시
	}
];
const dentistSignUpStepsDef = [
	{
		index: 0,
		label: "환영",
		disabled: false,		// step 표시 (고정)
		isValid: undefined, 	// undefined(표시x) / true(ok아이콘) / fase(fail아이콘)
		optional: false,		// 옵션문구 표시
	},
	{
		index: 1,
		label: "1",
		disabled: false,		// step 표시 (고정)
		isValid: undefined, 	// undefined(표시x) / true(ok아이콘) / fase(fail아이콘)
		optional: false,		// 옵션문구 표시
	},
	{
		index: 2,
		label: "2",
		disabled: false,		// step 표시 (고정)
		isValid: undefined, 	// undefined(표시x) / true(ok아이콘) / fase(fail아이콘)
		optional: false,		// 옵션문구 표시
	},
	{
		index: 3,
		label: "완료",
		disabled: false,		// step 표시 (고정)
		isValid: undefined, 	// undefined(표시x) / true(ok아이콘) / fase(fail아이콘)
		optional: false,		// 옵션문구 표시
	}
];



export const signUpStepMachine = createMachine(
	{
		id: 'signUpStep',
		initial: 'step1',
		context: {
			memberType: 'D0001',
			steps: dentistSignUpStepsDef,
			currentStepIndex: 0,
			lastStepIndex: dentistSignUpStepsDef.length - 1,
			isLastStep: false,
			isPreviousStepsValid: true,
			agreeTos: true,
			agreePs: true,
			accountInfoValidated: true,
			extInfoValidated: false,
			accountInfo: accountInfoDef,
		},
		states: {
			//welcome
			step1: {
				on: {
					SET_INIT: { actions: ['init'],target: 'step1'},
					SET_AGREE_TOS: { actions: ['setAgreeTos']},
					SET_AGREE_PS: { actions: ['setAgreePs']},
					SET_VALID: { actions: ['setValid']},
					NEXT: { actions: ['setNextStep'], guard: 'isStep1Valid', target: 'step2' },
				},
			},		
			//기본 정보
			step2: {
				on: {
					SET_INIT: { actions: ['init'],target: 'step1'},
					SET_ACCOUNT_INFO: { actions: ['setAccountInfo']},
					SET_VALID: { actions: ['setValid']},
					PREV: { actions: ['setPrevStep'],target: 'step1'},
					NEXT: [
						{ actions: ['setNextStep'], guard: 'isStep2Valid', target: 'step3' },
						{ actions: ['setNextStep'], guard: 'isStep2SkipValid', target: 'done' }
					],
				},
			},
			//추가 정보
			step3: {						
				on: {
					SET_INIT: { actions: ['init'],target: 'step1'},
					SET_ACCOUNT_EXT_INFO: { actions: ['setExtInfo']},
					SET_ACCOUNT_EXT_INFO_ITEM: { actions: ['setExtInfoItem']},
					SET_VALID: { actions: ['setValid']},
					PREV: { actions: ['setPrevStep'],target: 'step2'},
					NEXT: { actions: ['setNextStep'], guard: 'isStep3Valid', target: 'done' },
				},
			},
			//최종 확정		
			done: {
				on: {		
					SET_INIT: { actions: ['init'],target: 'step1'},
				},
				type: 'final',
			}
		}
	},
	{
		actions: {
			init: assign({
				memberType:({context, event}) => event.value,
				steps:({context, event}) => (event.value === 'D0001')?dentistSignUpStepsDef:otherSignUpStepsDef,
				currentStepIndex: 0,
				lastStepIndex:({context, event}) => (event.value === 'D0001')?dentistSignUpStepsDef.length - 1:otherSignUpStepsDef.length - 1,
				isLastStep: false,
				isPreviousStepsValid: true,
				agreeTos: true,
				agreePs: true,
				accountInfoValidated: true,
				extInfoValidated: false,
				accountInfo: ({context, event}) => {
					const acountInfo = {...accountInfoDef, member_type:event.value};
					if(event.value === 'D0001') {
						acountInfo.ext_info = dentistOnlyInfoDef;//추가
					}
					return acountInfo;
				},
			}),
			setAgreeTos: assign({
				agreeTos: ({context, event}) => event.value
			}),		
			setAgreePs: assign({
				agreePs: ({context, event}) => event.value
			}),			
			setAccountInfo: assign({
				accountInfo: ({context, event}) => {
					console.log("setAccountInfo",event);
					return event.value.values;
				},
				accountInfoValidated: ({context, event}) => event.value.isValid
			}),		
			setExtInfo: assign({
				accountInfo: ({context, event}) => {
					console.log("setExtInfo",event);
					const acountInfo = {...context.accountInfo, ext_info: event.value.values};
					console.log("setExtInfo",event);
					return acountInfo;
				},
				extInfoValidated: ({context, event}) => event.value.isValid
			}),	
			setExtInfoItem: assign({
				accountInfo: ({context, event}) => {
					console.log("setExtInfo",event);
					const acountInfo = {...context.accountInfo, ext_info: event.value};
					console.log("setExtInfo",event);
					return acountInfo;
				},
			}),


			setPrevStep: assign({
				isLastStep: ({context}) => Math.max(context.currentStepIndex - 1, 0) === context.lastStepIndex,
				currentStepIndex: ({context}) => Math.max(context.currentStepIndex - 1, 0),
			}),			
			setNextStep: assign({
				isLastStep: ({context}) => Math.min(context.currentStepIndex + 1, context.lastStepIndex) === context.lastStepIndex,
				currentStepIndex: ({context}) => Math.min(context.currentStepIndex + 1, context.lastStepIndex),
			}),
			setValid: assign({
				steps: ( {context, event} ) => {
					return context.steps.map((step, index) => ({
						...step,
						isValid: index === context.currentStepIndex ? event.value : step.isValid,
					  }));
				}
			})
		},
		guards: {
			isEmpty:  ({ context }) => isEmptyObject(context?.memberCommonData),
			notEmpty: ({ context }) => !isEmptyObject(context?.memberCommonData),
			//데이터가 존재하고 현재 요건충족
			isStep1Valid: ( {context}) => {		
				let valid =  (context.currentStepIndex > 0)? 
				context.steps.slice(0, context.currentStepIndex).findIndex((step) => step.isValid === false) === -1
				: true;
				console.log("isStep1Valid", valid && context?.agreeTos && context?.agreePs);
				return (valid && context?.agreeTos && context?.agreePs);
			},
			isStep2Valid: ( {context}) => {				
				let valid =  (context.currentStepIndex > 0)? 
				context.steps.slice(0, context.currentStepIndex).findIndex((step) => step.isValid === false) === -1
				: true;
				let memberValid = (context.memberType === "D0001")? true: false;
				console.log("isStep2Valid", valid && context?.accountInfoValidated && memberValid);
				return (valid && context?.accountInfoValidated && memberValid);
			},
			isStep2SkipValid: ( {context}) => {				
				let valid =  (context.currentStepIndex > 0)? 
				context.steps.slice(0, context.currentStepIndex).findIndex((step) => step.isValid === false) === -1
				: true;
				let memberValid = (context.memberType !== "D0001")? true: false;
				console.log("isStep2SkipValid",valid && context?.accountInfoValidated && memberValid);
				return (valid && context?.accountInfoValidated && memberValid);
			},
			isStep3Valid: ( {context}) => {				
				let valid =  (context.currentStepIndex > 0)? 
				context.steps.slice(0, context.currentStepIndex).findIndex((step) => step.isValid === false) === -1
				: true;
				console.log("isStep3Valid",valid && context?.extInfoValidated);
				return (valid && context?.extInfoValidated);
			},
			isNotLastStep: ({ context }) => !context.isLastStep,
		}

	}
  );