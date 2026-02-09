import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
const ProductApp = lazy(() => import('productmodule/ProductApp'));
const CartApp = lazy(() => import('cartmodule/CartApp'));
const CheckoutApp = lazy(() => import('checkoutmodule/CheckoutApp'));
const AdminApp = lazy(() => import('adminpanel/AdminApp'));

const App = () => {
    return (
        <BrowserRouter>
            <div>
                <nav style={{ padding: '20px', background: '#333', color: 'white' }}>
                    <Link to="/" style={{ margin: '0 10px', color: 'white' }}>Ana Səhifə</Link>
                    <Link to="/products" style={{ margin: '0 10px', color: 'white' }}>Məhsullar</Link>
                    <Link to="/cart" style={{ margin: '0 10px', color: 'white' }}>Səbət</Link>
                    <Link to="/checkout" style={{ margin: '0 10px', color: 'white' }}>Ödəniş</Link>
                    <Link to="/admin" style={{ margin: '0 10px', color: 'white' }}>Admin</Link>
                </nav>

                <div style={{ padding: '20px' }}>
                    <Suspense fallback={<div>Yüklənir...</div>}>
                        <Routes>
                            <Route path="/" element={<h1>Ana Səhifə</h1>} />
                            <Route path="/products" element={<ProductApp />} />
                            <Route path="/cart" element={<CartApp />} />
                            <Route path="/checkout" element={<CheckoutApp />} />
                            <Route path="/admin" element={<AdminApp />} />
                        </Routes>
                    </Suspense>
                </div>
            </div>
        </BrowserRouter>
    );
};

export default App;