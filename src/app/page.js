'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import Image from 'next/image';

import mockProductsData from '../data/products.json';

const MOCK_PRODUCTS = mockProductsData;
const CATEGORIES = ['All', ...new Set(mockProductsData.map(p => p.category))];

export default function POS() {
  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [activeCategory, setActiveCategory] = useState('All');
  const [cart, setCart] = useState([]);
  const [loadingDb, setLoadingDb] = useState(true);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const { data, error } = await supabase.from('products').select('*');
        if (data && data.length > 0) {
          setProducts(data);
        }
      } catch (err) {
        console.log('Using mock data, Supabase might not be connected yet.');
      } finally {
        setLoadingDb(false);
      }
    }
    fetchProducts();
  }, []);

  const filteredProducts = activeCategory === 'All' 
    ? products 
    : products.filter(p => p.category === activeCategory);

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.qty + delta;
        return newQty > 0 ? { ...item, qty: newQty } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

  const checkout = () => {
    alert(`Checkout complete! Total: ฿${total.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`);
    setCart([]);
  };

  return (
    <div className="pos-container">
      {/* Sidebar Categories */}
      <div className="sidebar">
        <div className="brand">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="#3b82f6" strokeWidth="2"/>
            <path d="M12 7V17M7 12H17" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          Horizon<span>POS</span>
        </div>
        {CATEGORIES.map(cat => (
          <button 
            key={cat} 
            className={`category-btn ${activeCategory === cat ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="header">
          <h2>Products {loadingDb && <span style={{fontSize: '14px', color: 'var(--text-muted)'}}>(Loading DB...)</span>}</h2>
          <p>Select items to add to cart</p>
        </div>

        <div className="product-grid">
          {filteredProducts.map(product => (
            <div key={product.id} className="product-card" onClick={() => addToCart(product)}>
              {/* Using standard img for simpler local path resolution without Next config adjustments */}
              <img src={product.image_url} alt={product.name} className="product-image" />
              <div className="product-info">
                <div className="product-title">{product.name}</div>
                <div className="product-price">฿{product.price.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
              </div>
            </div>
          ))}
          {filteredProducts.length === 0 && (
            <p style={{color: 'var(--text-muted)'}}>No products found in this category.</p>
          )}
        </div>
      </div>

      {/* Cart Panel */}
      <div className="cart-panel">
        <div className="cart-header">
          <h3>Current Order</h3>
        </div>
        <div className="cart-items">
          {cart.length === 0 ? (
            <p style={{color: 'var(--text-muted)', textAlign: 'center', marginTop: '20px'}}>Cart is empty</p>
          ) : (
            cart.map(item => (
              <div key={item.id} className="cart-item">
                <div className="cart-item-info">
                  <div className="cart-item-title">{item.name}</div>
                  <div className="cart-item-price">฿{(item.price * item.qty).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                </div>
                <div className="cart-item-controls">
                  <button className="qty-btn" onClick={() => updateQty(item.id, -1)}>-</button>
                  <span style={{width: '20px', textAlign: 'center'}}>{item.qty}</span>
                  <button className="qty-btn" onClick={() => updateQty(item.id, 1)}>+</button>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="cart-footer">
          <div className="cart-total">
            <span>Total:</span>
            <span>฿{total.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
          </div>
          <button className="checkout-btn" disabled={cart.length === 0} onClick={checkout}>
            Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
