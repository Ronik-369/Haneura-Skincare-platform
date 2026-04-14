import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import API from '../services/api';
import '../styles/Products.css';

const ProductsPage = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cart, setCart] = useState(() => {
        try { return JSON.parse(localStorage.getItem('haneura_cart') || '[]'); } catch { return []; }
    });
    const [showCart, setShowCart] = useState(false);
    const [showCheckout, setShowCheckout] = useState(false);
    const [checkoutStep, setCheckoutStep] = useState('address');
    const [address, setAddress] = useState({ name: '', phone: '', address: '', city: '', state: '', pincode: '' });
    const [orderLoading, setOrderLoading] = useState(false);
    const [orderError, setOrderError] = useState('');
    const [orders, setOrders] = useState([]);
    const [showOrders, setShowOrders] = useState(false);
    const [filter, setFilter] = useState('All');
    const [addedId, setAddedId] = useState(null); // for animation
    const [flyItem, setFlyItem] = useState(null); // flying animation
    const [bouncingCard, setBouncingCard] = useState(null); // card bounce animation
    const cartBtnRef = useRef(null);
    const navigate = useNavigate();
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    useEffect(() => {
        API.get('/products').then(({ data }) => { setProducts(data); setLoading(false); }).catch(() => setLoading(false));
    }, []);

    useEffect(() => {
        localStorage.setItem('haneura_cart', JSON.stringify(cart));
    }, [cart]);

    const skinTypes = ['All', ...new Set(products.map(p => p.skinType))];
    const filtered = filter === 'All' ? products : products.filter(p => p.skinType === filter);

    const addToCart = (product, e) => {
        // Simple button state change
        setAddedId(product._id);
        setTimeout(() => setAddedId(null), 800);

        // Simple flying dot animation
        if (e && cartBtnRef.current) {
            const rect = e.currentTarget.getBoundingClientRect();
            const cartRect = cartBtnRef.current.getBoundingClientRect();
            setFlyItem({
                startX: rect.left + rect.width / 2,
                startY: rect.top + rect.height / 2,
                endX: cartRect.left + cartRect.width / 2,
                endY: cartRect.top + cartRect.height / 2,
                id: Date.now()
            });
            setTimeout(() => setFlyItem(null), 600);
        }

        // Simple cart button bounce
        if (cartBtnRef.current) {
            cartBtnRef.current.classList.add('cart-button-bounce');
            setTimeout(() => {
                if (cartBtnRef.current) {
                    cartBtnRef.current.classList.remove('cart-button-bounce');
                }
            }, 300);
        }

        setCart(prev => {
            const existing = prev.find(i => i.productId === product._id);
            if (existing) return prev.map(i => i.productId === product._id ? { ...i, quantity: i.quantity + 1 } : i);
            return [...prev, { productId: product._id, productName: product.productName, price: product.price, image: product.image, quantity: 1 }];
        });
    };

    const removeFromCart = (productId) => setCart(prev => prev.filter(i => i.productId !== productId));
    const updateQty = (productId, qty) => {
        if (qty < 1) return removeFromCart(productId);
        setCart(prev => prev.map(i => i.productId === productId ? { ...i, quantity: qty } : i));
    };

    const cartTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

    const handleCheckout = async () => {
        if (!userInfo) {
            setShowCheckout(false);
            navigate('/login');
            return;
        }
        if (!address.name || !address.phone || !address.address || !address.city || !address.pincode) {
            setOrderError('Please fill all required fields');
            return;
        }
        setOrderLoading(true);
        setOrderError('');
        try {
            const { data } = await API.post('/orders/create', {
                items: cart.map(i => ({ productId: i.productId, quantity: i.quantity })),
                shippingAddress: address
            });

            const options = {
                key: data.keyId,
                amount: data.amount,
                currency: data.currency,
                name: 'Haneura Skin',
                description: `Order of ${cartCount} item(s)`,
                order_id: data.razorpayOrderId,
                handler: async (response) => {
                    try {
                        await API.post('/orders/verify', {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            orderId: data.orderId
                        });
                        setCart([]);
                        localStorage.removeItem('haneura_cart');
                        setCheckoutStep('success');
                    } catch {
                        setOrderError('Payment verification failed. Please contact support.');
                    }
                },
                prefill: { name: userInfo?.name || '', email: userInfo?.email || '' },
                theme: { color: '#C6A76A' },
                modal: { ondismiss: () => setOrderLoading(false) }
            };

            if (!window.Razorpay) {
                setOrderError('Payment gateway not loaded. Please refresh the page.');
                setOrderLoading(false);
                return;
            }
            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', (resp) => {
                setOrderError(`Payment failed: ${resp.error?.description || 'Please try again.'}`);
                setOrderLoading(false);
            });
            rzp.open();
        } catch (err) {
            const msg = err.response?.data?.message || err.message || 'Failed to create order';
            setOrderError(msg);
            setOrderLoading(false);
        }
    };

    const fetchOrders = async () => {
        if (!userInfo) { navigate('/login'); return; }
        try {
            const { data } = await API.get('/orders/my');
            setOrders(data);
            setShowOrders(true);
        } catch { alert('Failed to load orders'); }
    };

    return (
        <div className="products-page luxury-bg-page">
            <Navbar />
            
            {/* Single Luxury Background Orb */}
            <div className="luxury-bg-orb"></div>

            {/* Simple Flying dot animation */}
            {flyItem && (
                <div className="flying-dot" style={{
                    left: flyItem.startX,
                    top: flyItem.startY,
                    '--endX': `${flyItem.endX - flyItem.startX}px`,
                    '--endY': `${flyItem.endY - flyItem.startY}px`,
                }} />
            )}

            {/* Cart Sidebar */}
            {showCart && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex' }}>
                    <div style={{ flex: 1, background: 'rgba(0,0,0,0.4)' }} onClick={() => setShowCart(false)} />
                    <div style={{ width: 'min(380px, 100vw)', background: '#fff', height: '100%', overflowY: 'auto', padding: 24, boxShadow: '-4px 0 20px rgba(0,0,0,0.1)', animation: 'slideInRight 0.25s ease-out' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h2 style={{ margin: 0, fontSize: 20 }}>Your Bag ({cartCount})</h2>
                            <button onClick={() => setShowCart(false)} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#64748b' }}>✕</button>
                        </div>
                        {cart.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                                <div style={{ fontSize: 48, marginBottom: 12 }}>🛍️</div>
                                <p style={{ color: '#64748b' }}>Your bag is empty</p>
                            </div>
                        ) : (
                            <>
                                {cart.map(item => (
                                    <div key={item.productId} style={{ display: 'flex', gap: 12, marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid #f1f5f9' }}>
                                        {item.image && <img src={item.image} alt={item.productName} style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }} />}
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <p style={{ margin: 0, fontWeight: 600, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.productName}</p>
                                            <p style={{ margin: '4px 0', color: '#C6A76A', fontWeight: 700, fontSize: 14 }}>₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <button onClick={() => updateQty(item.productId, item.quantity - 1)} style={{ width: 28, height: 28, border: '1px solid #e2e8f0', borderRadius: 4, background: '#fff', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>−</button>
                                                <span style={{ fontWeight: 600, minWidth: 20, textAlign: 'center' }}>{item.quantity}</span>
                                                <button onClick={() => updateQty(item.productId, item.quantity + 1)} style={{ width: 28, height: 28, border: '1px solid #e2e8f0', borderRadius: 4, background: '#fff', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
                                                <button onClick={() => removeFromCart(item.productId)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: 12 }}>Remove</button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                <div style={{ borderTop: '2px solid #f1f5f9', paddingTop: 16 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                                        <span style={{ fontWeight: 700 }}>Total</span>
                                        <span style={{ fontWeight: 700, fontSize: 20, color: '#C6A76A' }}>₹{cartTotal.toLocaleString('en-IN')}</span>
                                    </div>
                                    <button onClick={() => { setShowCart(false); setShowCheckout(true); setCheckoutStep('address'); setOrderError(''); }} style={{ width: '100%', padding: 14, background: '#0F172A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 15, cursor: 'pointer' }}>
                                        Proceed to Checkout →
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Checkout Modal */}
            {showCheckout && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1001, padding: 16 }}>
                    <div style={{ background: '#fff', borderRadius: 16, padding: 28, maxWidth: 480, width: '100%', maxHeight: '90vh', overflowY: 'auto', animation: 'fadeInUp 0.25s ease-out' }}>
                        {checkoutStep === 'success' ? (
                            <div style={{ textAlign: 'center', padding: '20px 0' }}>
                                <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
                                <h2 style={{ marginBottom: 8 }}>Order Placed!</h2>
                                <p style={{ color: '#64748b', marginBottom: 20 }}>Your order is confirmed and will be shipped soon.</p>
                                <button onClick={() => { setShowCheckout(false); fetchOrders(); }} style={{ padding: '12px 24px', background: '#C6A76A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}>View My Orders</button>
                            </div>
                        ) : (
                            <>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                    <h2 style={{ margin: 0, fontSize: 18 }}>Shipping Details</h2>
                                    <button onClick={() => setShowCheckout(false)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#64748b' }}>✕</button>
                                </div>

                                {/* Not logged in warning */}
                                {!userInfo && (
                                    <div style={{ background: '#fef3c7', border: '1px solid #fde68a', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#78350f' }}>
                                        ⚠️ You need to <strong style={{ cursor: 'pointer', textDecoration: 'underline' }} onClick={() => { setShowCheckout(false); navigate('/login'); }}>login</strong> to place an order.
                                    </div>
                                )}

                                {/* Order summary */}
                                <div style={{ background: '#f8fafc', borderRadius: 8, padding: 12, marginBottom: 20 }}>
                                    {cart.map(i => (
                                        <div key={i.productId} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                                            <span style={{ flex: 1, marginRight: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{i.productName} ×{i.quantity}</span>
                                            <span style={{ flexShrink: 0 }}>₹{(i.price * i.quantity).toLocaleString('en-IN')}</span>
                                        </div>
                                    ))}
                                    <div style={{ borderTop: '1px solid #e2e8f0', marginTop: 8, paddingTop: 8, display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                                        <span>Total</span><span style={{ color: '#C6A76A' }}>₹{cartTotal.toLocaleString('en-IN')}</span>
                                    </div>
                                </div>

                                {/* Address form */}
                                {[['name', 'Full Name *'], ['phone', 'Phone *'], ['address', 'Street Address *'], ['city', 'City *'], ['state', 'State'], ['pincode', 'Pincode *']].map(([field, label]) => (
                                    <div key={field} style={{ marginBottom: 10 }}>
                                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4, color: '#374151' }}>{label}</label>
                                        <input type="text" value={address[field]} onChange={e => setAddress(p => ({ ...p, [field]: e.target.value }))} style={{ width: '100%', padding: '9px 12px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 14, boxSizing: 'border-box' }} />
                                    </div>
                                ))}

                                {orderError && (
                                    <div style={{ background: '#fef2f2', border: '1px solid #fee2e2', color: '#7f1d1d', padding: '10px 14px', borderRadius: 8, marginBottom: 12, fontSize: 13 }}>
                                        ❌ {orderError}
                                    </div>
                                )}

                                <button onClick={handleCheckout} disabled={orderLoading} style={{ width: '100%', padding: 14, background: '#C6A76A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 15, cursor: orderLoading ? 'not-allowed' : 'pointer', marginTop: 8, opacity: orderLoading ? 0.7 : 1 }}>
                                    {orderLoading ? 'Processing...' : `Pay ₹${cartTotal.toLocaleString('en-IN')}`}
                                </button>
                                <p style={{ textAlign: 'center', fontSize: 11, color: '#94a3b8', marginTop: 10 }}>🔒 Secured by Razorpay · UPI, Cards, Net Banking</p>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Orders Modal */}
            {showOrders && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1001, padding: 16 }}>
                    <div style={{ background: '#fff', borderRadius: 16, padding: 28, maxWidth: 560, width: '100%', maxHeight: '80vh', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h2 style={{ margin: 0, fontSize: 18 }}>My Orders</h2>
                            <button onClick={() => setShowOrders(false)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#64748b' }}>✕</button>
                        </div>
                        {orders.length === 0 ? <p style={{ color: '#64748b', textAlign: 'center', padding: 40 }}>No orders yet.</p> : orders.map(order => (
                            <div key={order._id} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 16, marginBottom: 12 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                                    <span style={{ fontSize: 12, color: '#64748b' }}>#{order._id.slice(-6).toUpperCase()}</span>
                                    <span style={{ fontSize: 12, padding: '2px 8px', borderRadius: 12, background: order.status === 'paid' ? '#d1fae5' : '#fef3c7', color: order.status === 'paid' ? '#065f46' : '#78350f', fontWeight: 600 }}>{order.status}</span>
                                </div>
                                {order.items.map((item, i) => (
                                    <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
                                        {item.image && <img src={item.image} alt={item.productName} style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }} />}
                                        <div>
                                            <p style={{ margin: 0, fontSize: 13, fontWeight: 600 }}>{item.productName}</p>
                                            <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>Qty: {item.quantity} · ₹{item.price?.toLocaleString('en-IN')}</p>
                                        </div>
                                    </div>
                                ))}
                                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 8, marginTop: 8, display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ fontSize: 12, color: '#64748b' }}>{new Date(order.createdAt).toLocaleDateString('en-IN')}</span>
                                    <span style={{ fontWeight: 700, color: '#C6A76A' }}>₹{order.totalAmount?.toLocaleString('en-IN')}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="container">
                <header className="page-header">
                    <h4 className="luxury-text">SKINCARE COLLECTION</h4>
                    <h1><em>Haneura</em> Clinical <span>Formulations</span></h1>
                    <p>Designed by our specialists for professional home results.</p>
                </header>

                {/* Filter + Cart bar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 144, marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {skinTypes.map(t => (
                            <button key={t} onClick={() => setFilter(t)} style={{ padding: '6px 14px', borderRadius: 20, border: `1px solid ${filter === t ? '#C6A76A' : '#e2e8f0'}`, background: filter === t ? '#C6A76A' : '#fff', color: filter === t ? '#fff' : '#64748b', fontSize: 13, cursor: 'pointer', fontWeight: filter === t ? 600 : 400, transition: 'all 0.2s' }}>
                                {t}
                            </button>
                        ))}
                    </div>
                    <div style={{ display: 'flex', gap: 10 }}>
                        {userInfo && (
                            <button onClick={fetchOrders} style={{ padding: '8px 14px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
                                📦 Orders
                            </button>
                        )}
                        <button ref={cartBtnRef} onClick={() => setShowCart(true)} style={{ padding: '8px 16px', background: '#0F172A', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, transition: 'transform 0.15s' }}>
                            🛍️ Bag
                            {cartCount > 0 && (
                                <span style={{ background: '#C6A76A', color: '#fff', borderRadius: '50%', width: 20, height: 20, fontSize: 11, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, animation: cartCount > 0 ? 'popIn 0.3s ease-out' : 'none' }}>
                                    {cartCount}
                                </span>
                            )}
                        </button>
                    </div>
                </div>

                {loading ? <div className="loading">Loading products...</div> : (
                    <>
                        {/* Featured Products Section */}
                        {filtered.filter(product => 
                            ['Haneura Elixir', 'Midnight Restore', 'Purified Essence'].includes(product.productName)
                        ).length > 0 && (
                            <div className="featured-section">
                                <div className="section-header">
                                    <h3 className="luxury-text">Featured Formulations</h3>
                                    <p>As seen on our homepage - our most celebrated clinical formulations</p>
                                </div>
                                <div className="products-grid featured-grid">
                                    {filtered.filter(product => 
                                        ['Haneura Elixir', 'Midnight Restore', 'Purified Essence'].includes(product.productName)
                                    ).map(product => (
                                        <div key={product._id} className="product-card premium-card featured-product" style={{ transition: 'transform 0.2s, box-shadow 0.2s' }}>
                                            <div className="featured-badge">Featured</div>
                                            <div className="product-image">
                                                <img src={product.image || 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400'} alt={product.productName} />
                                                <div className="skin-tag">{product.skinType}</div>
                                            </div>
                                            <div className="product-info">
                                                <h3>{product.productName}</h3>
                                                <p>{product.description}</p>
                                                <div className="product-footer">
                                                    <span className="price">₹{product.price.toLocaleString('en-IN')}</span>
                                                    <button
                                                        className={`btn-primary add-to-bag-btn ${addedId === product._id ? 'added' : ''}`}
                                                        onClick={(e) => addToCart(product, e)}
                                                    >
                                                        {addedId === product._id ? 'Added' : 'Add to Cart'}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        
                        {/* Other Products Section */}
                        {filtered.filter(product => 
                            !['Haneura Elixir', 'Midnight Restore', 'Purified Essence'].includes(product.productName)
                        ).length > 0 && (
                            <div className="other-products-section">
                                <div className="section-header">
                                    <h3 className="luxury-text">All Formulations</h3>
                                    <p>Complete range of clinical-grade skincare solutions</p>
                                </div>
                                <div className="products-grid">
                                    {filtered.filter(product => 
                                        !['Haneura Elixir', 'Midnight Restore', 'Purified Essence'].includes(product.productName)
                                    ).map(product => (
                                        <div key={product._id} className="product-card premium-card" style={{ transition: 'transform 0.2s, box-shadow 0.2s' }}>
                                            <div className="product-image">
                                                <img src={product.image || 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400'} alt={product.productName} />
                                                <div className="skin-tag">{product.skinType}</div>
                                            </div>
                                            <div className="product-info">
                                                <h3>{product.productName}</h3>
                                                <p>{product.description}</p>
                                                <div className="product-footer">
                                                    <span className="price">₹{product.price.toLocaleString('en-IN')}</span>
                                                    <button
                                                        className={`btn-primary add-to-bag-btn ${addedId === product._id ? 'added' : ''}`}
                                                        onClick={(e) => addToCart(product, e)}
                                                    >
                                                        {addedId === product._id ? 'Added' : 'Add to Cart'}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
            <Footer />
        </div>
    );
};

export default ProductsPage;