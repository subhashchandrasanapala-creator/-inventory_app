import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getOrders, createOrder, deleteOrder, getProducts, getCustomers } from '../api';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([{ product_id: '', quantity: 1 }]);

  const load = async () => {
    const [o, p, c] = await Promise.all([getOrders(), getProducts(), getCustomers()]);
    setOrders(o.data); setProducts(p.data); setCustomers(c.data);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const close = () => {
    setShowModal(false);
    setCustomerId('');
    setItems([{ product_id: '', quantity: 1 }]);
  };

  const addItem = () => setItems(i => [...i, { product_id: '', quantity: 1 }]);
  const removeItem = (idx) => setItems(i => i.filter((_, j) => j !== idx));
  const updateItem = (idx, field, val) =>
    setItems(i => i.map((item, j) => j === idx ? { ...item, [field]: val } : item));

  const calcTotal = () =>
    items.reduce((sum, item) => {
      const p = products.find(p => p.id === parseInt(item.product_id));
      return sum + (p ? p.price * item.quantity : 0);
    }, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customerId) return toast.error('Select a customer');
    if (items.some(i => !i.product_id)) return toast.error('Select a product for each item');
    try {
      await createOrder({
        customer_id: parseInt(customerId),
        items: items.map(i => ({ product_id: parseInt(i.product_id), quantity: parseInt(i.quantity) }))
      });
      toast.success('Order created!');
      load(); close();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error occurred');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      await deleteOrder(id);
      toast.success('Order cancelled');
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error');
    }
  };

  if (loading) return <div className="empty">Loading orders...</div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Orders</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Create Order</button>
      </div>

      <div className="card">
        {orders.length === 0 ? (
          <div className="empty">No orders yet. Create your first order!</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Order ID</th><th>Customer</th><th>Total</th><th>Date</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td style={{ fontFamily: 'Space Mono, monospace', fontSize: 12 }}>#{o.id}</td>
                    <td>{o.customer?.full_name || `Customer #${o.customer_id}`}</td>
                    <td style={{ fontWeight: 700, color: 'var(--success)' }}>₹{o.total_amount.toFixed(2)}</td>
                    <td style={{ color: 'var(--text2)', fontSize: 13 }}>{new Date(o.created_at).toLocaleDateString()}</td>
                    <td style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-edit" onClick={() => setShowDetail(o)}>Details</button>
                      <button className="btn btn-danger" onClick={() => handleDelete(o.id)}>Cancel</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Order Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={close}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Create Order</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Customer</label>
                <select className="form-input" value={customerId} onChange={e => setCustomerId(e.target.value)} required>
                  <option value="">Select customer...</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.full_name}</option>)}
                </select>
              </div>

              <div className="form-label" style={{ marginBottom: 10 }}>Order Items</div>
              {items.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 10, alignItems: 'center' }}>
                  <select
                    className="form-input"
                    value={item.product_id}
                    onChange={e => updateItem(idx, 'product_id', e.target.value)}
                    required
                    style={{ flex: 2 }}
                  >
                    <option value="">Select product...</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name} (₹{p.price} | Stock: {p.quantity})</option>
                    ))}
                  </select>
                  <input
                    className="form-input"
                    type="number" min="1"
                    value={item.quantity}
                    onChange={e => updateItem(idx, 'quantity', e.target.value)}
                    style={{ flex: 1 }}
                  />
                  {items.length > 1 && (
                    <button type="button" onClick={() => removeItem(idx)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', fontSize: 18 }}>✕</button>
                  )}
                </div>
              ))}
              <button type="button" className="btn btn-sm btn-edit" onClick={addItem} style={{ marginBottom: 16 }}>+ Add Item</button>

              <div style={{ background: 'var(--surface2)', borderRadius: 8, padding: '10px 14px', marginBottom: 16 }}>
                <span style={{ color: 'var(--text2)', fontSize: 13 }}>Estimated Total: </span>
                <span style={{ fontWeight: 700, color: 'var(--success)' }}>₹{calcTotal().toFixed(2)}</span>
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-cancel" onClick={close}>Cancel</button>
                <button type="submit" className="btn btn-primary">Place Order</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {showDetail && (
        <div className="modal-overlay" onClick={() => setShowDetail(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Order #{showDetail.id} Details</h2>
            <p style={{ color: 'var(--text2)', marginBottom: 16 }}>
              Customer: <strong style={{ color: 'var(--text)' }}>{showDetail.customer?.full_name || `#${showDetail.customer_id}`}</strong><br />
              Date: {new Date(showDetail.created_at).toLocaleString()}
            </p>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 16 }}>
              <thead>
                <tr><th style={{ textAlign: 'left', padding: '6px 0', color: 'var(--text2)', fontSize: 12 }}>Product</th><th>Qty</th><th>Unit Price</th><th>Subtotal</th></tr>
              </thead>
              <tbody>
                {showDetail.items?.map(item => (
                  <tr key={item.id}>
                    <td style={{ padding: '8px 0' }}>{item.product?.name || `Product #${item.product_id}`}</td>
                    <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                    <td>₹{item.unit_price.toFixed(2)}</td>
                    <td style={{ fontWeight: 600 }}>₹{(item.unit_price * item.quantity).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ textAlign: 'right', fontWeight: 700, fontSize: 16, color: 'var(--success)' }}>
              Total: ₹{showDetail.total_amount.toFixed(2)}
            </div>
            <div className="form-actions" style={{ marginTop: 20 }}>
              <button className="btn btn-primary" onClick={() => setShowDetail(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
