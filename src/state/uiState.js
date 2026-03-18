import { createContext, useContext, useState } from "react";

const UIContext = createContext(null);

export function UIProvider({ children }) {
  const [panel, setPanel] = useState(null); 
  // panel = { type, data }

  return (
    <UIContext.Provider value={{ panel, setPanel }}>
      {children}
    </UIContext.Provider>
  );
}

export function useUI() {
  return useContext(UIContext);
}
