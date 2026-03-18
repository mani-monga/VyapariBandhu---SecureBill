export function printNodeById(nodeId) {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  const node = document.getElementById(nodeId);
  if (!node) return;

  const container = document.createElement("div");
  container.id = "print-area";
  container.style.position = "absolute";
  container.style.left = "0";
  container.style.top = "0";
  container.style.width = "100%";
  container.appendChild(node.cloneNode(true));

  document.body.appendChild(container);

  setTimeout(() => {
    window.print();
    setTimeout(() => {
      document.body.removeChild(container);
    }, 300);
  }, 100);
}
