import React from 'react';
import ReactDOM from 'react-dom/client';
import 'App.scss';
import App from './App';
//import reportWebVitals from './reportWebVitals';
import { BrowserRouter } from 'react-router-dom';
import { HashRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';


const queryClient = new QueryClient();

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <QueryClientProvider client={queryClient}>
    <BrowserRouter future={{v7_startTransition: true, v7_relativeSplatPath: true}}>
    <App />
    </BrowserRouter>
    </QueryClientProvider>
);


// 앱의 퍼포먼스시간들을 분석
//reportWebVitals(console.log);
