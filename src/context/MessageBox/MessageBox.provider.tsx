'use client'

import { createContext, ReactNode, useCallback, useState } from "react";

export interface MessageBoxData {
    id: string;
    type: 'success' | 'warning' | 'info' | 'error';
    desc: string;
}

type MessageBoxContextType = {
    messageBoxStack: MessageBoxData[];
    addMessageBox: (msg: Omit<MessageBoxData, 'id'>) => void;
    removeMessageBox: (id: string) => void;
}

export const MessageBoxContext = createContext<MessageBoxContextType>({
    messageBoxStack: [],
    addMessageBox: () => {},
    removeMessageBox: () => {},
});

export function MessageBoxProvider({ children }: { children: ReactNode }) {
    const [messageBoxStack, setMessageBoxStack] = useState<MessageBoxData[]>([]);

    const removeMessageBox = useCallback((id: string) => {
        setMessageBoxStack(prev => prev.filter(msg => msg.id !== id));
    }, []);

    const addMessageBox = useCallback((msg: Omit<MessageBoxData, 'id'>) => {
        const newMsg = {
            id: crypto.randomUUID(),
            ...msg
        };

        setMessageBoxStack(prev => [newMsg, ...prev]);

        setTimeout(() => removeMessageBox(newMsg.id), 10000);
    }, [removeMessageBox]);

    return (
        <MessageBoxContext.Provider value={{ messageBoxStack, addMessageBox, removeMessageBox }}>
            {children}
        </MessageBoxContext.Provider>
    );
}
