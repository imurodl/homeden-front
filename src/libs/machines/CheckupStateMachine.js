import { createMachine, assign } from 'xstate';
import { isEmptyObject } from 'libs';





const checkupStepsDef = [
	{
		index: 0,
		label: "준비",
		disabled: false,		// step 표시 (고정)
		isValid: undefined, 	// undefined(표시x) / true(ok아이콘) / fase(fail아이콘)
		optional: false,		// 옵션문구 표시
	},
	{
		index: 1,
		label: "1",
		disabled: false,
		isValid: undefined,
		optional: false,
	},
	{
		index: 2,
		label: "2",
		disabled: false,
		isValid: undefined,
		optional: false,
	},
	{
		index: 3,
		label: "3",
		disabled: false,
		isValid: undefined,
		optional: false,
	},
	{
		index: 4,
		label: "4",
		disabled: false,
		isValid: undefined,
		optional: false,
	},
	{
		index: 5,
		label: "5",
		disabled: false,
		isValid: undefined,
		optional: false,
	}
];



export const checkupStepMachine = createMachine(
	{
		id: 'checkupStep',
		initial: 'step0',
		context: {
			checkupSteps: checkupStepsDef,
			currentStepIndex: 0,
			lastStepIndex: checkupStepsDef.length - 1,
			isLastStep: false,
			isPreviousStepsValid: true,
			questionnaire: {},
			checkupImages: {},
			aiReport:{},
		},
		states: {
			//준비
			step0: {
				on: {
					SET_INIT: { actions: ['init'],target: 'step0'},
					SET_DATA: { actions: ['setData']},
					NEXT: { actions: ['setNextStep'], guard: 'isPreviousStepsValid', target: 'step1' },
				},
			},		
			//환자정보 및 문진답변 확인 (readonly)
			step1: {
				on: {
					SET_INIT: { actions: ['init'],target: 'step0'},
					SET_VALID: { actions: ['setValid']},
					PREV: { actions: ['setPrevStep'],target: 'step0'},
					NEXT: { actions: ['setNextStep'], guard: 'isPreviousStepsValid', target: 'step2' },
					SET_QUESTIONNAIRE: {
						actions: ['setQuestionnaire'],
					}
				},
			},
			//AI추론데이터 확인 (readonly)
			step2: {						
				on: {
					SET_INIT: { actions: ['init'],target: 'step0'},
					SET_VALID: { actions: ['setValid']},
					PREV: { actions: ['setPrevStep'],target: 'step1'},
					NEXT: { actions: ['setNextStep'], guard: 'isPreviousStepsValid', target: 'step3' },
					SET_CHECKUPDATA: {
						actions: ['setCheckupData'],
					}
				},
			},
			//의사 검진 작업 (수정)
			step3: {
				on: {
					SET_INIT: { actions: ['init'],target: 'step0' },
					SET_VALID: { actions: ['setValid']},
					PREV: { actions: ['setPrevStep'],target: 'step2'},
					NEXT: { actions: ['setNextStep'], guard: 'isPreviousStepsValid', target: 'step4' },
				},
			},
			//종합소견 (step3 자동생성) 및 추가 설명 추가 (수정)
			step4: {
				on: {
					SET_INIT: {actions: ['init'],target: 'step0'},
					SET_VALID: { actions: ['setValid']},
					PREV: { actions: ['setPrevStep'],target: 'step3'},
					NEXT: { actions: ['setNextStep'], guard: 'isPreviousStepsValid', target: 'step5' },
				},
			},
			//예상 견적 (step4 자동생성) 및 수정 가능 (수정) - 옵션
			step5: {
				on: {		
					SET_INIT: {actions: ['init'],target: 'step0'},
					SET_VALID: { actions: ['setValid']},
					PREV: { actions: ['setPrevStep'],target: 'step4'},
					NEXT: { actions: ['setNextStep'], guard: 'isPreviousStepsValid', target: 'done' },
				},
			},	
			//최종 확정		
			done: {
				on: {		
					SET_INIT: {actions: ['init'],target: 'step0'},
				},
				type: 'final',
			}
		}
	},
	{
		actions: {
			init: assign({
				checkupSteps: checkupStepsDef,
				currentStepIndex: 0,
				lastStepIndex: checkupStepsDef.length - 1,
				isLastStep: false,
				isPreviousStepsValid: true,
				questionnaire: {},
				checkupImages: {},
				aiReport:{},
			}),
			setData: assign({
				questionnaire: ({context, event}) => event.value?.questionnaire,
				checkupImages: ({context, event}) => event.value?.checkupImages,
				aiReport: ({context, event}) => event.value?.aiReport,
			}),		
			setQuestionnaire: assign({
				questionnaire: ({context, event}) => event.value,
			}),
			setCheckupData: assign({
				aiReport: ({context, event}) => event.value,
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
				checkupSteps: ( {context, event} ) => {
					return context.checkupSteps.map((step, index) => ({
						...step,
						isValid: index === context.currentStepIndex ? event.value : step.isValid,
					  }));
				}
			})
		},
		guards: {
			isEmpty:  ({ context }) => isEmptyObject(context?.questionnaire),
			notEmpty: ({ context }) => !isEmptyObject(context?.questionnaire),
			//데이터가 존재하고 현재 요건충족
			isPreviousStepsValid: ( {context}) => {				
				let valid =  (context.currentStepIndex > 0)? 
				context.checkupSteps.slice(0, context.currentStepIndex).findIndex((step) => step.isValid === false) === -1
				: true;
				return (valid && 
					!isEmptyObject(context?.questionnaire) && 
					!isEmptyObject(context?.checkupImages) && 
					!isEmptyObject(context?.aiReport) 
				);
			},
			isNotLastStep: ({ context }) => !context.isLastStep,
		}

	}
  );