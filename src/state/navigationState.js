import { createContext, useContext, useState } from "react";

const NavigationContext = createContext(null);

export function NavigationProvider({ children }) {
  const [nav, setNav] = useState({
    screen: "dashboard",
    selectedId: null,
  });

  return (
    <NavigationContext.Provider value={{ nav, setNav }}>
      {children}
    </NavigationContext.Provider>
  );
}

export function useNav() {
  const ctx = useContext(NavigationContext);

  if (!ctx) {
    throw new Error("useNav must be used inside NavigationProvider");
  }

  return ctx;
}
