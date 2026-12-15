import { useEffect, useState } from 'react';

const emptyForm = {
  productName: '',
  category: '',
  price: '',
  stock: '',
  description: '',
};

export default function ProductForm({ initialProduct, onSave, onCancel, saving }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (initialProduct) {
      setForm({
        productName: initialProduct.productName || '',
        category: initialProduct.category || '',
        price: String(initialProduct.price ?? ''),
        stock: String(initialProduct.stock ?? ''),
        description: initialProduct.description || '',
      });
    } else {
      setForm(emptyForm);
    }
  }, [initialProduct]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSave({
      productName: form.productName.trim(),
      category: form.category.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      description: form.description.trim(),
    });
  }

  return (
    <section className="panel form-panel">
      <div className="panel-header">
        <h2>{initialProduct ? 'Edit Product' : 'New Product'}</h2>
        <button type="button" className="btn btn-sm" onClick={onCancel}>
          Close
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="productName">Product Name</label>
            <input
              id="productName"
              name="productName"
              value={form.productName}
              onChange={handleChange}
              placeholder="e.g. Ceramic Pour-Over"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="category">Category</label>
            <input
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              placeholder="e.g. Kitchen"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="price">Price ($)</label>
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              placeholder="24.50"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="stock">Stock</label>
            <input
              id="stock"
              name="stock"
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={handleChange}
              placeholder="12"
              required
            />
          </div>

          <div className="field full">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              rows="2"
              value={form.description}
              onChange={handleChange}
              placeholder="Short notes about the product..."
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : initialProduct ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </form>
    </section>
  );
}
