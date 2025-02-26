import * as React from 'react';
import { useLocalization } from '@progress/kendo-react-intl';
import { Dialog, DialogActionsBar } from '@progress/kendo-react-dialogs';
import { Editor} from '@progress/kendo-react-editor';
import { Button } from '@progress/kendo-react-buttons';


export const EditorDialog = (props) => {
	const {title, value, width, height, readolny, onToggleDlg} = props;
	const localizationService = useLocalization();



	 return (
			<Dialog width={width} height={height} title={title} onClose={onToggleDlg}>
					<Editor style={{ height: `100%` }} value={value}/>
			</Dialog>
	 )
  }