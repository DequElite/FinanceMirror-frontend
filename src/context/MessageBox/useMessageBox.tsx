'use client'

import { useContext } from "react";
import { MessageBoxContext } from "./MessageBox.provider";

export function useMessageBox() {
    const { messageBoxStack, addMessageBox, removeMessageBox } = useContext(MessageBoxContext);
    return { messageBoxStack, addMessageBox, removeMessageBox };
}
