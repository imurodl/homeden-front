
import React, { forwardRef } from 'react';
import { Editor, EditorTools, EditorUtils, ProseMirror } from '@progress/kendo-react-editor';
import { EditorSaveTool } from './EditorSaveTool';
const {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Subscript,
  Superscript,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Indent,
  Outdent,
  OrderedList,
  UnorderedList,
  Undo,
  Redo,
  FontSize,
  FontName,
  FormatBlock,
  Link,
  Unlink,
  InsertImage,
  ViewHtml,
  InsertTable,
  AddRowBefore,
  AddRowAfter,
  AddColumnBefore,
  AddColumnAfter,
  DeleteRow,
  DeleteColumn,
  DeleteTable,
  MergeCells,
  SplitCell,
	Print,
  Pdf,
	NumberedList,
  BulletedList,
	SelectAll
} = EditorTools;
const {
  EditorState,
  EditorView
} = ProseMirror;
const {
  imageResizing,
  tableResizing
} = EditorUtils;

const constraints = {
  maxHeight: 600,
  //maxWidth: 750,
  //minWidth: 555,
  minHeight: 250
};
const resize = {
   resize: 'vertical'
};



export const EditorCustom = forwardRef((props, ref) => {
  const {data} = props;
  

	const onMount = event => {
    const {plugins,doc} = event.viewProps.state;
   
		return new EditorView({
      mount: event.dom
    }, {
      ...event.viewProps,
      state: EditorState.create({
        doc,
        plugins: [...tableResizing(), ...plugins, imageResizing()]
      })
    });
  };

  const onChange = (event) => {
    //console.log("event",event);
  
  }

  return (
		<Editor 
      ref={ref}
			onMount={onMount}
			tools={[
        [EditorSaveTool],
				[Undo, Redo], 
				[Pdf, Print],
				[Bold, Italic, Underline, Strikethrough], 
				[Subscript, Superscript], 
				[AlignLeft, AlignCenter, AlignRight, AlignJustify], 
				[Indent, Outdent], 
				[OrderedList, UnorderedList], [NumberedList, BulletedList],
				FontSize, FontName, FormatBlock, 
				[SelectAll],[Link, Unlink, InsertImage, ViewHtml], [InsertTable], [AddRowBefore, AddRowAfter, AddColumnBefore, AddColumnAfter], [DeleteRow, DeleteColumn, DeleteTable], [MergeCells, SplitCell]
			]} 
			//contentStyle={{height: 300}} 
      defaultContent={data}
			resizable={true}
			style={{
        height: 360,
        width: '100%',
        ...constraints,
        ...resize
      }}
      onChange={onChange}
		/>
	);
});

