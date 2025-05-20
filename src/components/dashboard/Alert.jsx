import * as React from 'react';

import { Popup } from '@progress/kendo-react-popup';
import {
  ListView,
  ListViewHeader,
  ListViewFooter,
} from '@progress/kendo-react-listview';
import { Avatar } from '@progress/kendo-react-layout';
import { Notification } from '@progress/kendo-react-notification';
import { Button } from '@progress/kendo-react-buttons';
import { SvgIcon } from '@progress/kendo-react-common';
import { bellIcon } from '@progress/kendo-svg-icons';

let contacts = [
   {
     message: 'Jesy joined the Team',
     image: require('../../assets/people/Joey.png'),
     additionalText: 'Congratulate her'
   },
   {
      message: 'Sam invited you to the class',
      image: require('../../assets/people/RickardPingston.png'),
      additionalText: 'Joy invited you to the class'
    },
    {
      message: 'Your order has been dispatched',
      image: require('../../assets/people/BaseAvatar.png'),
      additionalText: 'Your order has been shipped'
    },
 ];

 export const Alert = () => {
   const anchor = React.useRef(null);
   const [show, setShow] = React.useState(false);
  const [notifications, setNotifications] = React.useState('2')

   const MyHeader = () => {
    return (
      <ListViewHeader
        className="pl-3 pb-2 pt-2"
      >
        알림 <span className="notification-badge">{`${notifications} 개 새 알림`}</span>
      </ListViewHeader>
    );
  };
  
  const MyFooter = () => {
    let messages = 0;
    contacts.map((i) => {
      return messages = messages + i.messages;
    });
    return (
      <ListViewFooter
        className="pl-3 pb-2 pt-2"
      >
       <div>
       <Button type={'submit'} className="mark-button" onClick={() => {setNotifications('0')}}>
          모두 읽음 표시
         </Button>
       </div>
      </ListViewFooter>
    );
  };
  
  const MyItemRender = (props) => {
    let item = props.dataItem;
    return (
      <div
        className="row p-2 align-middle k-listview-item"
        style={{
          margin: 0,
        }}
      >
        <div className="col-2 avatar-container">
          <Avatar type="image">
            <img
             src={item.image}
             alt="name"
            />
          </Avatar>
        </div>
        <div className="col-6 message-container">
          <h1>
            {item.message}
          </h1>
          <h2>
            {item.additionalText}
          </h2>
        </div>
      </div>
    );
  };

   const onClick = () => {
     setShow(!show);
   };
  
   return (
     <div>
       <button
         className="k-button k-button-md k-rounded-md k-button-solid k-button-solid-base"
         onClick={onClick}
         ref={anchor}
       >
         <SvgIcon icon={bellIcon} />
       </button>
       <Popup anchor={anchor.current} show={show} popupClass={'popup-content'}>
         <ListView
           data={contacts}
           item={MyItemRender}
           style={{
            width: '320px',
           }}
           header={MyHeader}
           footer={MyFooter}
         />
       </Popup>
     </div>
   );
 };