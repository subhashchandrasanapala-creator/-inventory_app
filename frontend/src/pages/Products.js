import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../api';

const emptyForm = { name: '', sku: '', price: '', quantity: '' };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);

  const load = () => getProducts().then(r => setProducts(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (p) => {
    setEditing(p);
    setForm({ name: p.name, sku: p.sku, price: p.price, quantity: p.quantity });
    setShowModal(true);
  };
  const close = () => setShowModal(false);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, price: parseFloat(form.price), quantity: parseInt(form.quantity) };
    try {
      if (editing) {
        const { sku, ...updatePayload } = payload;
        await updateProduct(editing.id, updatePayload);
        toast.success('Product updated!');
      } else {
        await createProduct(payload);
        toast.success('Product created!');
      }
      load(); close();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error occurred');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await deleteProduct(id);
      toast.success('Product deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error occurred');
    }
  };

  if (loading) return <div className="empty">Loading products...</div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Products</h1>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Product</button>
      </div>

      <div className="card">
        {products.length === 0 ? (
          <div className="empty">No products yet. Add your first product!</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th><th>SKU</th><th>Price</th><th>Qty</th><th>Stock</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td style={{ fontFamily: 'Space Mono, monospace', fontSize: 12 }}>{p.sku}</td>
                    <td>₹{p.price.toFixed(2)}</td>
                    <td>{p.quantity}</td>
                    <td>
                      <span className={`badge ${p.quantity <= 5 ? 'badge-low' : 'badge-ok'}`}>
                        {p.quantity <= 5 ? 'Low' : 'OK'}
                      </span>
                    </td>
                    <td style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-edit" onClick={() => openEdit(p)}>Edit</button>
                      <button className="btn btn-danger" onClick={() => handleDelete(p.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={close}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">{editing ? 'Edit Product' : 'Add Product'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Product Name</label>
                <input className="form-input" name="name" value={form.name} onChange={handleChange} required placeholder="e.g. Wireless Mouse" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">SKU / Code</label>
                  <input className="form-input" name="sku" value={form.sku} onChange={handleChange} required disabled={!!editing} placeholder="e.g. WM-001" />
                </div>
                <div className="form-group">
                  <label className="form-label">Price (₹)</label>
                  <input className="form-input" name="price" type="number" step="0.01" min="0.01" value={form.price} onChange={handleChange} required placeholder="0.00" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Quantity in Stock</label>
                <input className="form-input" name="quantity" type="number" min="0" value={form.quantity} onChange={handleChange} required placeholder="0" />
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-cancel" onClick={close}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Save Changes' : 'Create Product'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
