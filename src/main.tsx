import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import 'antd/dist/reset.css';
import './index.css';
import App from './App.tsx';
import { store } from './store';
import { MessageProvider } from './hooks/useMessage.tsx';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <Provider store={store}>
            <MessageProvider>
                <App />
            </MessageProvider>
        </Provider>
    </StrictMode>,
);
