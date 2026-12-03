import { createContext, useContext } from "react";

export const PromptContext = createContext(null);

export function usePrompt() {
    return useContext(PromptContext);
}

