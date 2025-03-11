import * as React from 'react';
import DaumPostcode from 'react-daum-postcode';
import { useLocalization } from '@progress/kendo-react-intl';
import { Window } from '@progress/kendo-react-dialogs';
import { TextBox} from '@progress/kendo-react-inputs';
import { searchIcon } from '@progress/kendo-svg-icons';
import { Button } from '@progress/kendo-react-buttons';
import { useGet, LoadingPanelTr} from 'libs';
import { DetailGrid } from 'components/Grid/DetailGrid'
import { statusDef, hospitalTypeDef, linkTypeDef} from 'data/defineDatas'


const DATA_ITEM_KEY = "ykiho";
const INITIAL_SORT = [ { field: "yadmNm", dir: "asc"}]; //가입대기 부터



export const HospitalSearchDialog = (props) => {
	const {onComplete,onToggleDlg} = props;
	const localizationService = useLocalization();
	const searchInputRef = React.useRef(null);
	const [keyword, setKeyword] = React.useState('');
	const gridRef = React.useRef(null);

  /* 로그인 체크  */
  const { data, isLoading, refetch: getData } = useGet(`/v1/hospbasis/list/${keyword}/1/1000`,[`hospitalSearch`, `${keyword}`],0,false,false);
  const gridData = React.useMemo( 
    () => {
			if(data?.success && data?.code === "0000") {
        return data?.data?.items
      }
      return [];
  }, [data]);



	const changeKeyword = (e) => {	
		console.log(e.target.value);
		setKeyword(e.target.value);
	}

	const handleSearch = () => {
		console.log(searchInputRef.current.value);
		getData();
	}

	const selectionChange = (event) => {
		console.log(event);

	}	



	 return (
		<Window  initialLeft={10} initialTop={10} width={800} height={800} title={'의료기관 검색'} onClose={onToggleDlg}>
			<div className={'my-3 d-flex flex-row'}>
					<TextBox ref={searchInputRef} placeholder="병원명 입력" onChange={changeKeyword}
						onKeyDown={(e) => {
							if (e.key === 'Enter') {
								handleSearch();
							}
						}}
						/>
					<Button className="ml-2" svgIcon={searchIcon} type="button" themeColor={'success'} onClick={handleSearch}/>				
			</div>

			<div ref={gridRef}>
			{isLoading ? <LoadingPanelTr targetRef={gridRef} tagerClassName={".k-table-tbody"} colSpan={3}/> : null}
				{/* 검색 의료기관 리스트 */}
				<DetailGrid 
					dataItemKey={DATA_ITEM_KEY}
					width={"auto"}
					isShowToolBar={false}
					initialSort={INITIAL_SORT}
					isVisiableCommandCell={false}
					detailComponent={null}
					totalFilterable={true}
					totalPageable={true}
					columns={[
						{ type: "text", field: "yadmNm", title: `병원명`, width:"200px", editable:false, filterable: true, sortable:true, columnMenu:false },
						{ type: "text", field: "addr", title: `주소`, width:"400px", editable:false, filterable: true, sortable:true, columnMenu:false },
						{ type: "text", field: "telno", title: `전화번호`, width:"150px", editable:false, filterable: true, sortable:true},		
					]} 
					//onAction={actionProcess}
					gridData={gridData}
					selectable={{
						enabled: true,
						mode: 'single'
					}}
					onSelectionChange={selectionChange}
					/>
			</div>


		</Window>
	 )
  }