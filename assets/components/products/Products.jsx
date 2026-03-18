import { useEffect, useState } from "react";
import { v4 as uuid } from "uuid";
import { getProducts, addProduct, deleteProduct } from "../../storage/product";

export default function Products() {
  const [products, setProducts] = useState([]);

  async function load() {
    setProducts(await getProducts());
  }

  useEffect(() => {
    load();
  }, []);

  async function addSample() {

    const sample = [
    ["Bangur", "Cement", 300, 100],
    ["Ambuja", "Cement", 350, 100],
    ["Sariya", "TMT", 58.5, 610],
    ["Nerolac Excel 20L", "Paint", 120, 50],
    ["Nerolac Suraksha 20L", "Paint", 120, 50],
    ];

    sample.forEach(item => {
        addProduct({
            id: uuid(),
            name: item[0],
            category: item[1],
            rate: item[2],
            stock: item[3],
            createdAt: Date.now(),
        });
    });

    load();
  }

  return (
    <div>
      <button onClick={addSample}>Add Product</button>

      <ul>
        {products.map(p => (
          <li key={p.id}>
            {p.name}
            <button onClick={() => {
              deleteProduct(p.id);
              load();
            }}>
              ❌
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
