import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Products = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);

    useEffect(() => {
        fetchProducts();
    }, [selectedCategory, search]);

    const fetchProducts = async () => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            const { data } = await axios.get(`https://invoice-backend-20wq.onrender.com/api/products?category=${selectedCategory}&search=${search}`, { headers });
            setProducts(data.products);
            setCategories(data.categories);
        } catch (error) {
            console.error('Error fetching products', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete product "${name}"? This cannot be undone.`)) return;
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            await axios.delete(`https://invoice-backend-20wq.onrender.com/api/products/${id}`, { headers });
            setProducts(products.filter(p => p.id !== id));
        } catch (error) {
            alert('Error deleting product: ' + (error.response?.data?.message || error.message));
        }
    };

    const isSales = user?.role === 'sales';

    return (
        <Layout page_title="Product Catalog" page_subtitle="Manage your product inventory and pricing">
            {/* Page Toolbar */}
            <div className="page-toolbar">
                <div className="toolbar-left">
                    <div className="toolbar-search">
                        <i className="fas fa-search"></i>
                        <input 
                            type="text" 
                            placeholder="Search products..." 
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>
                <div className="toolbar-right">
                    {!isSales && (
                        <Link to="/products/create" className="btn btn-primary">
                            <i className="fas fa-plus"></i> Add Product
                        </Link>
                    )}
                </div>
            </div>

            {/* Category Filters */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
                <button 
                    onClick={() => setSelectedCategory('')}
                    className={`btn ${selectedCategory === '' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ borderRadius: '20px' }}>
                    All Products
                </button>
                {categories.map((cat, idx) => (
                    <button 
                        key={idx}
                        onClick={() => setSelectedCategory(cat)}
                        className={`btn ${selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ borderRadius: '20px' }}>
                        {cat}
                    </button>
                ))}
            </div>

            {/* Products Table */}
            <div className="card">
                <div className="card-body card-body--table">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Code</th>
                                <th>Name</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Stock</th>
                                {!isSales && <th className="text-right">Actions</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {products.length === 0 ? (
                                <tr>
                                    <td colSpan={isSales ? 5 : 6} className="text-center text-muted">No products found.</td>
                                </tr>
                            ) : (
                                products.map(product => (
                                    <tr key={product.id}>
                                        <td><strong>{product.product_code}</strong></td>
                                        <td>{product.product_name}</td>
                                        <td><span className="badge badge-regular">{product.category}</span></td>
                                        <td className="td-amount">{formatCurrency(product.selling_price)}</td>
                                        <td>
                                            <span style={{ color: product.current_stock < product.min_stock_level ? 'var(--danger)' : 'inherit' }}>
                                                {product.current_stock}
                                            </span>
                                        </td>
                                        {!isSales && (
                                            <td className="text-right">
                                                <div className="table-actions">
                                                    <Link to={`/products/${product.id}/edit`} className="tbl-btn"><i className="fas fa-edit"></i></Link>
                                                    <button className="tbl-btn tbl-btn--danger" onClick={() => handleDelete(product.id, product.product_name)}><i className="fas fa-trash"></i></button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </Layout>
    );
};

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount || 0);
};

export default Products;
