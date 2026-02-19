import React, { createContext, useContext } from 'react';
import { message } from 'antd';

type MessageContextType = ReturnType<typeof message.useMessage>[0];

const MessageContext = createContext<MessageContextType | null>(null);

export const MessageProvider: React.FC<{ children: React.ReactNode }> = ({
    children,
}) => {
    // глобальная конфигурация
    message.config({
        top: 24,

        rtl: false,
        duration: 3,
    });

    const [messageApi, contextHolder] = message.useMessage();

    return (
        <MessageContext.Provider value={messageApi}>
            {contextHolder}
            {children}
        </MessageContext.Provider>
    );
};

// Хук для вызова сообщений
export const useMessage = () => {
    const ctx = useContext(MessageContext);
    if (!ctx) {
        throw new Error(
            'useGlobalMessage должен использоваться внутри <MessageProvider>',
        );
    }
    return ctx;
};
