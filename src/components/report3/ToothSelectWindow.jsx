import * as React from 'react';
import { Window } from '@progress/kendo-react-dialogs';


export const ToothSelectWindow = (props) => {
	const {data,setData,onOk} = props;


	 return (
		<>
			{data?.visible && (
				<Window width={350}  title={data?.title??''} onClose={()=>setData({visible:false})}>
					aaa
	  		</Window>
		)}
		</>
	 )
  }