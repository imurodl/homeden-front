import React, { forwardRef } from 'react';
import { Editor, EditorTools, EditorUtils, ProseMirror } from '@progress/kendo-react-editor';
import { EditorSaveTool } from './EditorSaveTool';
import { Button } from '@progress/kendo-react-buttons';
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
  EditorView,
  Plugin, 
  PluginKey
} = ProseMirror;

const {
  imageResizing,
  tableResizing
} = EditorUtils;


export const EditorCustom2 = forwardRef((props, ref) => {
  const {data, height, resize, resizable, constraints, editable, hideToolBar, onSave, showSaveButton} = props;
  const internalRef = React.useRef(null);
  const editorRef = ref || internalRef;

  React.useEffect(() => {
    setHtml(data??" ");    
  }, [data]);

  /* 편집기 내용 설정 */
  const setHtml = (content) => {
    if (editorRef.current) {
      const view = editorRef.current.view;
      if (view) {
        EditorUtils.setHtml(view, content??" ");
      }
    }
  };

  /* 편집기 내용 가져오기 */
  const getHtml = () => {
    if (editorRef.current) {
      const view = editorRef.current.view;
      if (view) {
        return EditorUtils.getHtml(view.state);
      }
    }
  };

  const onMount = (event) => {
    const state = event.viewProps.state;
    const plugins = [
      ...state.plugins,
      new Plugin({
        key: new PluginKey("readonly"),
        props: {
          editable: () => editable,
        },
        //filterTransaction: (tr, _st) => editorRef.current || !tr.docChanged,
      }),
    ];
    return new EditorView({
      mount: event.dom
    }, {
      ...event.viewProps,
      state: EditorState.create({
        doc: state.doc,
        plugins: [...tableResizing(), ...plugins, imageResizing()]
      })
    });
    
  };

  const changeData = () => {
    const htmlContent = getHtml();
    onSave(htmlContent);     
  }

  return (
    <>
		<Editor 
      ref={editorRef}
			onMount={onMount}
			tools={(!editable || hideToolBar)?[]
        :[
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
      defaultContent={data}
			resizable={resizable}
      style={{
        height: height,
        ...constraints,
        resize: resize
      }}
		/>  
    {showSaveButton && (
      <div className='my-2 d-flex justify-content-end'>
        <Button type="button" fillMode="solid" themeColor="primary" onClick={changeData}>저장</Button>
      </div>
    )}
    
    </>
	);
});

