/**
 * DtQuestionnaireView
 *-------------------------------------------------------------------------------------------
 * 문진표 뷰어 (답 포함)
 *-------------------------------------------------------------------------------------------
 */
 import React from 'react';
 import { useLoginInfoStore,checkupStepMachine,isExistItemArray } from 'libs';
 import { ListView, ListViewHeader, ListViewFooter, ListViewItemProps } from "@progress/kendo-react-listview";
 import { GridLayout, GridLayoutItem } from "@progress/kendo-react-layout";
 import { Hint } from '@progress/kendo-react-labels';
 import { RadioButton, Checkbox, TextArea, TextBox, NumericTextBox } from '@progress/kendo-react-inputs';

 const cellWidth = 150;

 //뷰어 요소
 const ItemRender = (props) => {
	const {dataItem, index, editable, onChangeItem} = props;
	const getColWidth = (length) => {
		return Math.max(length*15+20,cellWidth);
	}
	return (
		<div className='k-listview-item p-2 align-middle' style={{ width: "auto"}}>
			<div className="col-12">
				<span style={{fontWeight: "bold"}}>{index}) {dataItem.question}</span>
			</div>
			<div className="col-12 m-2">
			{
				//싱글 선택
				(dataItem?.type === "singleSelect" && dataItem?.data ) ? (
					<GridLayout
						align={{vertical: "stretch"}}
						rows={Array.from({ length: 1 }, () => ({height: 50}))}
						cols={Array.from({ length: dataItem?.data.length }, () => ({width: cellWidth}))}
						gap={{rows: 0, cols: 10}}
					> 
					{
						dataItem?.data.map((choice, i) => (
							<GridLayoutItem className={`box box-${i}`} key={i} style={{width: `${getColWidth(choice.name.length)}px`}}>
								<RadioButton size={'medium'} value={choice.value} label={choice.name} disabled={!editable} checked={dataItem?.value === choice.value} />
							</GridLayoutItem>				
						))
					}
					</GridLayout>
				

				//멀티 선택
				) : (dataItem?.type === "multiSelect") ? (
					<GridLayout
						align={{vertical: "stretch"}}
						rows={Array.from({ length: 1 }, () => ({height: 50}))}
						cols={Array.from({ length: dataItem?.data.length }, () => ({width: 200}))}
						gap={{rows: 0, cols: 10}}
					> 
					{
						dataItem?.data.map((choice, i) => (
							<GridLayoutItem className={`box box-${i}`} key={i} style={{width: `${getColWidth(choice.name.length)}px`}}>
								<Checkbox size={'medium'} label={choice.name} name={choice.value.toString()}  readOnly={!editable} checked={isExistItemArray(dataItem?.value,choice.value)} />
								
							</GridLayoutItem>				
						))
					}
					</GridLayout>
				) : (dataItem?.type === "number") ? (
					<>
						{/*<NumericTextBox defaultValue={dataItem?.value} width={100} readOnly={!editable} format="n" min={0} max={10} />*/}
						<TextBox defaultValue={dataItem?.value} readOnly={!editable} style={{width: "100px"}} />
					</>
				) : (dataItem?.type === "string") ? (
					<>
						<TextArea autoFocus={false} maxLength={500} value={dataItem?.value} readOnly={!editable} autoSize={true} rows={2} style={{width: "100%"}} />
						<Hint direction={'end'}>{dataItem?.value.length} / {500}</Hint>
					</>	
				) : null
				}							
			</div>
		</div>
	);
 }

 const Header = (props) => {
    return (
        <ListViewHeader className="title p-4 border-bottom" >
            <span>(치과) 병력과 증상</span>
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
	const {data, editMode} = props;
	return (
		<>
		<ListView
			data={data?.items??[]}
			item={ (props) => <ItemRender {...props} editable={editMode}/>}
			style={{ width: "100%", height: "100%" }}
			header={() => <Header />}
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