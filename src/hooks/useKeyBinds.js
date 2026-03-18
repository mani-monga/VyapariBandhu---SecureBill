import { useEffect } from "react";

export default function useKeybinds(actions) {
  useEffect(() => {
    function handler(e) {
      const isMac = e.metaKey;
      const mod = isMac || e.ctrlKey;

      const tag = e.target?.tagName;
      const isTyping =
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        e.target?.isContentEditable;
      if (isTyping) return;

      if (!mod) return;

      const key = e.key.toLowerCase();
      if (key === "n") return actions.invoice?.();
      if (key === "p") return actions.purchase?.();
      if (key === "u" && e.shiftKey) return actions.customer?.();
      if (key === "e" && e.shiftKey) return actions.expense?.();
      if (key === "1") return actions.dashboard?.();
      if (key === "2") return actions.inventory?.();
      if (key === "3") return actions.customers?.();
      if (key === "4") return actions.suppliers?.();
      if (key === "5") return actions.purchases?.();
      if (key === "6") return actions.sales?.();
    }

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [actions]);
}
