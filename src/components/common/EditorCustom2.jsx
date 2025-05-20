import React, { forwardRef } from 'react';
import { Editor, EditorTools, EditorUtils, ProseMirror } from '@progress/kendo-react-editor';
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
  const {
    data, 
    height, 
    resize, 
    resizable, 
    constraints, 
    editable, 
    hideToolBar, 
    onSave, 
    showSaveButton,
    onContentChange
  } = props;
  
  const internalRef = React.useRef(null);
  const editorRef = ref || internalRef;
  const [currentContent, setCurrentContent] = React.useState(data || "");

  React.useEffect(() => {
    try {
      setHtml(data || "");
      setCurrentContent(data || "");
    } catch (error) {
      console.error("에디터 컨텐츠 설정 오류:", error);
    }
  }, [data]);

  /* 편집기 내용 설정 */
  const setHtml = (content) => {
    try {
      if (editorRef.current) {
        const view = editorRef.current.view;
        if (view) {
          EditorUtils.setHtml(view, content || "");
        }
      }
    } catch (error) {
      console.error("에디터 HTML 설정 오류:", error);
    }
  };

  /* 편집기 내용 가져오기 */
  const getHtml = () => {
    try {
      if (editorRef.current) {
        const view = editorRef.current.view;
        if (view) {
          const html = EditorUtils.getHtml(view.state);
          if (html !== currentContent) {
            setCurrentContent(html);
            if (onContentChange && typeof onContentChange === 'function') {
              onContentChange(html);
            }
          }
          return html;
        }
      }
      return currentContent;
    } catch (error) {
      console.error("에디터 HTML 가져오기 오류:", error);
      return currentContent;
    }
  };

  React.useEffect(() => {
    if (editable && editorRef.current) {
      const intervalId = setInterval(() => {
        const html = getHtml();
        if (html !== currentContent) {
          setCurrentContent(html);
          if (onContentChange && typeof onContentChange === 'function') {
            onContentChange(html);
          }
        }
      }, 1000);

      return () => clearInterval(intervalId);
    }
  }, [editable, currentContent, onContentChange]);

  const onMount = (event) => {
    try {
      const state = event.viewProps.state;
      const plugins = [
        ...state.plugins,
        new Plugin({
          key: new PluginKey("readonly"),
          props: {
            editable: () => editable,
          },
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
    } catch (error) {
      console.error("에디터 마운트 오류:", error);
      return null;
    }
  };

  const changeData = () => {
    try {
      const htmlContent = getHtml();
      if (onSave && typeof onSave === 'function') {
        onSave(htmlContent);
      }
    } catch (error) {
      console.error("에디터 데이터 저장 오류:", error);
      alert("저장 중 오류가 발생했습니다.");
    }
  }

  return (
    <>
		<Editor 
      ref={editorRef}
			onMount={onMount}
			tools={(!editable || hideToolBar)?[]
        :[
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

