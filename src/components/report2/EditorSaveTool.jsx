import * as React from "react";
import { EditorUtils } from "@progress/kendo-react-editor";
import { Button } from "@progress/kendo-react-buttons";
import { applyFormatIcon } from "@progress/kendo-svg-icons";



export const EditorSaveTool = (props) => {
  const { view } = props;


  const onClick = () => {
		console.log("view",view?.state);
		const html = EditorUtils.getHtml(view?.state);
		console.log("html",html);
  };

  return (
    <Button
      onClick={onClick}
      svgIcon={applyFormatIcon}
      onMouseDown={(e) => e.preventDefault()}
      onPointerDown={(e) => e.preventDefault()}
    />
  );
};
