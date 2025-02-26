/**
 * DtQuestionnaireView
 *-------------------------------------------------------------------------------------------
 * 문진표 뷰어 (답 포함)
 *-------------------------------------------------------------------------------------------
 */
 import React from 'react';
 import { useMachine,useActor } from '@xstate/react';
 import { useLoginInfoStore,checkupStepMachine,isExistItemArray, useCheckupDataStore } from 'libs';
 import { ListView, ListViewHeader, ListViewFooter, ListViewItemProps } from "@progress/kendo-react-listview";
 import { GridLayout, GridLayoutItem } from "@progress/kendo-react-layout";
 import { Hint } from '@progress/kendo-react-labels';
 import { Input, RadioButton, Checkbox, TextArea, TextBox, NumericTextBox } from '@progress/kendo-react-inputs';
 import { Button } from '@progress/kendo-react-buttons';

 //뷰어 요소
 const ItemRender = (props) => {
	const {dataItem, index, editable, onChangeItem} = props;
	const [currentAnswerItem, setCurrentAnswerItem] = React.useState(dataItem);

	const getColWidth = (length) => {
		return length*16+20;
	}

	//답 변경
	const changeAnswer = (e) => {
		let newItem = {...dataItem, value:e.value};
		setCurrentAnswerItem(newItem);
	}
	const changeAnswerMultiSelect = (e) => {
		let newItem = {};
		if(e.value && !isExistItemArray(dataItem?.value,e.target.name)) {
			//체크 -> 추가
			newItem = {...dataItem, value: [...dataItem?.value, Number(e.target.name)]};

		} else {
			//미체크 -> 삭제
			newItem = {...dataItem, value: dataItem?.value.filter((v) => v !== Number(e.target.name))};
		}
		setCurrentAnswerItem(newItem);
	}


	return (
		<div className='k-listview-item p-2 align-middle' style={{ width: "auto"}}>
			<div className="col-12">
				<span style={{fontWeight: "bold"}}>{index}) {currentAnswerItem.question}</span>
			</div>
			<div className="col-12 m-2">
			{
				//싱글 선택
				(currentAnswerItem?.type === "singleSelect" && currentAnswerItem?.data ) ? (
					<GridLayout
						align={{vertical: "stretch"}}
						rows={Array.from({ length: 1 }, () => ({height: 50}))}
						cols={Array.from({ length: currentAnswerItem?.data.length }, () => ({width: 200}))}
						gap={{rows: 0, cols: 10}}
					> 
					{
						currentAnswerItem?.data.map((choice, i) => (
							<GridLayoutItem className={`box box-${i}`} key={i} style={{width: `${getColWidth(choice.name.length)}px`}}>
								<RadioButton size={'medium'} value={choice.value} label={choice.name} disabled={!editable} checked={currentAnswerItem?.value === choice.value} onChange={changeAnswer}/>
							</GridLayoutItem>				
						))
					}
					</GridLayout>
				

				//멀티 선택
				) : (currentAnswerItem?.type === "multiSelect") ? (
					<GridLayout
						align={{vertical: "stretch"}}
						rows={Array.from({ length: 1 }, () => ({height: 50}))}
						cols={Array.from({ length: currentAnswerItem?.data.length }, () => ({width: 200}))}
						gap={{rows: 0, cols: 10}}
					> 
					{
						currentAnswerItem?.data.map((choice, i) => (
							<GridLayoutItem className={`box box-${i}`} key={i} style={{width: `${getColWidth(choice.name.length)}px`}}>
								<Checkbox size={'medium'} label={choice.name} name={choice.value} disabled={!editable} checked={isExistItemArray(currentAnswerItem?.value,choice.value)} onChange={changeAnswerMultiSelect}/>
								
							</GridLayoutItem>				
						))
					}
					</GridLayout>
				) : (currentAnswerItem?.type === "number") ? (
					<>
						<NumericTextBox defaultValue={currentAnswerItem?.value} width={100} readOnly={!editable} format="n" min={0} max={10} onChange={changeAnswer}/>
						<Input autoFocus={false} defaultValue={currentAnswerItem?.value} width={100} readOnly={!editable} onChange={changeAnswer} onfocus="this.value = this.value;"/>
					</>
				) : (currentAnswerItem?.type === "string") ? (
					<>
						<TextArea 
							autoFocus={false} maxLength={500} value={currentAnswerItem?.value} autoSize={true} rows={2} style={{width: "100%"}} 
							onChange={changeAnswer} 
							//onKeyDown={(e) => e.stopPropagation()}
						/>
						<Hint direction={'end'}>{currentAnswerItem?.value.length} / {500}</Hint>
					</>	
				) : null
				}							
			</div>
		</div>
	);
 }

 const Header = (props) => {
	const {onChangeData} = props;
    return (
        <ListViewHeader className="title p-4 border-bottom" >
            <span>(치과) 병력과 증상</span>
			<Button disabled={false} size={'large'} themeColor={'primary'} fillMode={'solid'} rounded={'medium'} >
					저장
			</Button>
        </ListViewHeader>
    );
 };

 const Footer = (props) => {
	return (
		<ListViewFooter className="title p-2 border-top">
			 <span>총문항 수: {props.items.length}</span>
		</ListViewFooter>
	);
 };



//문진표 뷰어
 export const DtQuestionnaireView = (props) => {
	const {data, editMode, onChangeQuestionnaire} = props;
	const [questionnairData, setQuestionnairData] = React.useState(data);

	console.log("문진표 뷰어 랜더링",data);
	React.useEffect(() => {
		console.log("문진표 뷰어 1",data);
		console.log("문진표 뷰어 2",questionnairData);
	},[questionnairData]);

	//설문답안 변경(개별) -> 설문 업데이트
	const changeItem = (oItem) => {
		let newItems =  questionnairData.items.map((data) => (
			data.index === oItem.index ? oItem : data
		));
		setQuestionnairData({...questionnairData, items:newItems});
		//onChangeQuestionnaire({...data, items:newItems});
	}
	//설문 변경() -> 설문 업데이트
	const changeData = (oData) => {
		console.log("changeData",oData);
		//onChangeQuestionnaire({...data, items:newItems});
	}	

	return (
		<>
		<ListView
			data={data?.items??[]}
			item={ (props) => <ItemRender {...props} editable={editMode} onChangeItem={changeItem}/>}
			style={{ width: "100%", maxHeight: "500px" }}
			header={() => <Header onChangeData={changeData} />}
			footer={ () => <Footer items={data?.items??[]}/> }
		/>
		<style>
        {`
			.k-listview-content {
                overflow-y: auto !important;
            }
		`}
      </style>
	  </>
	)
 }