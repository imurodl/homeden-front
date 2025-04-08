/**
 * SignUp
 *-------------------------------------------------------------------------------------------
 * SignUp 페이지
 * 멤버타입별 회원가입 페이지
 * 멤버타입에 따라 가입 단계 변경
 *-------------------------------------------------------------------------------------------
 */
 import React from 'react';
 import {
  ListBox,
  ListBoxToolbar,
  processListBoxData,
} from "@progress/kendo-react-listbox";
const SELECTED_FIELD = "selected";
const data = [
  {
    name: "Steven White",
    selected: true,
  },
  {
    name: "Nancy King",
    selected: false,
  },
  {
    name: "Nancy Davolio",
    selected: false,
  },
  {
    name: "Robert Davolio",
    selected: false,
  },
  {
    name: "Michael Leverling",
    selected: false,
  },
  {
    name: "Andrew Callahan",
    selected: false,
  },
  {
    name: "Michael Suyama",
    selected: false,
  },
];

 
 export const Test = () => {

 
  const [employees, setEmployees] = React.useState(data);

  const handleItemClick = (event) => {
    setEmployees(
      employees.map((item) => {
        if (item.name === event.dataItem.name) {
          item[SELECTED_FIELD] = !item[SELECTED_FIELD];
        } else if (!event.nativeEvent.ctrlKey) {
          item[SELECTED_FIELD] = false;
        }
        return item;
      })
    );
  };
  const handleToolBarClick = (e) => {
    let toolName = e.toolName || "";
    let result = processListBoxData(employees, [], toolName, SELECTED_FIELD);
    setEmployees(result.listBoxOneData);
  };


  return (
    <div className="container d-flex justify-content-center align-items-center">
      <div className="col-6 text-center">
        <h6>Employees</h6>

        <ListBox
          style={{ height: 400, width: "100%" }}
          data={employees}
          textField="name"
          selectedField={SELECTED_FIELD}
          onItemClick={(e) => handleItemClick(e)}
          toolbar={() => (
            <ListBoxToolbar
              tools={["remove"]}
              data={employees}
              dataConnected={[]}
              onToolClick={handleToolBarClick}
            />
          )}
        />
      </div>
    </div>
  )
 }