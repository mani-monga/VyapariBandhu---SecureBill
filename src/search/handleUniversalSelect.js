export function handleUniversalSelect(item, nav) {
  switch (item.type) {
    case "product":
      nav.setNav({
        screen: "inventory",
        selectedId: item.payload.id,
      });
      break;

    case "customer":
      nav.setNav({
        screen: "customers",
        selectedId: item.payload.id,
      });
      break;

    case "invoice":
      nav.setNav({
        screen: "invoices",
        selectedId: item.payload.id,
      });
      break;
  }
}
