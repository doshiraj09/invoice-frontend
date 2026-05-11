import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import axios from 'axios';

const CreateProduct = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditMode = !!id;
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    
    const [product, setProduct] = useState({
        product_code: '',
        product_name: '',
        description: '',
        category: '',
        hsn_code: '',
        gst_rate: 18,
        unit_of_measurement: 'pcs',
        selling_price: '',
        purchase_price: '',
        mrp: '',
        current_stock: 0,
        min_stock_level: 10,
        brand: '',
        is_active: true
    });

    useEffect(() => {
        if (isEditMode) {
            fetchProduct();
        }
    }, [id]);

    const getAuthHeaders = () => {
        const info = JSON.parse(localStorage.getItem('userInfo'));
        return info?.token ? { Authorization: `Bearer ${info.token}` } : {};
    };

    const fetchProduct = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`https://invoice-backend-20wq.onrender.com/api/products/${id}`, { headers: getAuthHeaders() });
            setProduct(response.data);
        } catch (error) {
            console.error('Error fetching product:', error);
            alert('Product not found');
            navigate('/products');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setProduct(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        
        try {
            if (isEditMode) {
                await axios.put(`https://invoice-backend-20wq.onrender.com/api/products/${id}`, product, { headers: getAuthHeaders() });
                alert('Product updated successfully!');
            } else {
                await axios.post('https://invoice-backend-20wq.onrender.com/api/products', product, { headers: getAuthHeaders() });
                alert('Product created successfully!');
            }
            navigate('/products');
        } catch (error) {
            console.error('Error saving product:', error);
            alert('Error saving product: ' + (error.response?.data?.message || error.message));
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <Layout page_title={isEditMode ? 'Edit Product' : 'Add Product'}>
                <div className="text-center" style={{ padding: '40px' }}>Loading...</div>
            </Layout>
        );
    }

    return (
        <Layout page_title={isEditMode ? 'Edit Product' : 'Add Product'}>
            <form onSubmit={handleSubmit} className="entity-form">
                {/* Basic Information */}
                <div className="card form-card">
                    <div className="card-header">
                        <h2 className="card-title"><i className="fas fa-info-circle"></i> Basic Information</h2>
                    </div>
                    <div className="card-body">
                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Product Code <span className="required">*</span></label>
                                <input 
                                    type="text" 
                                    name="product_code" 
                                    value={product.product_code}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g., PRD001"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Product Name <span className="required">*</span></label>
                                <input 
                                    type="text" 
                                    name="product_name" 
                                    value={product.product_name}
                                    onChange={handleChange}
                                    required
                                    placeholder="Product name"
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Description</label>
                            <textarea 
                                name="description" 
                                value={product.description}
                                onChange={handleChange}
                                rows="3"
                                placeholder="Product description"
                            />
                        </div>
                        <div className="form-row-3">
                            <div className="form-group">
                                <label className="form-label">Category</label>
                                <input 
                                    type="text" 
                                    name="category" 
                                    value={product.category}
                                    onChange={handleChange}
                                    placeholder="e.g., Fertilizer"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Brand</label>
                                <input 
                                    type="text" 
                                    name="brand" 
                                    value={product.brand}
                                    onChange={handleChange}
                                    placeholder="Brand name"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Unit</label>
                                <select name="unit_of_measurement" value={product.unit_of_measurement} onChange={handleChange}>
                                    <option value="pcs">Pieces</option>
                                    <option value="kg">Kilogram</option>
                                    <option value="ltr">Liter</option>
                                    <option value="bag">Bag</option>
                                    <option value="box">Box</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Pricing & Tax */}
                <div className="card form-card">
                    <div className="card-header">
                        <h2 className="card-title"><i className="fas fa-rupee-sign"></i> Pricing & Tax</h2>
                    </div>
                    <div className="card-body">
                        <div className="form-row-3">
                            <div className="form-group">
                                <label className="form-label">Purchase Price <span className="required">*</span></label>
                                <input 
                                    type="number" 
                                    name="purchase_price" 
                                    value={product.purchase_price}
                                    onChange={handleChange}
                                    required
                                    step="0.01"
                                    min="0"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Selling Price <span className="required">*</span></label>
                                <input 
                                    type="number" 
                                    name="selling_price" 
                                    value={product.selling_price}
                                    onChange={handleChange}
                                    required
                                    step="0.01"
                                    min="0"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">MRP</label>
                                <input 
                                    type="number" 
                                    name="mrp" 
                                    value={product.mrp}
                                    onChange={handleChange}
                                    step="0.01"
                                    min="0"
                                />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">HSN Code</label>
                                <input 
                                    type="text" 
                                    name="hsn_code" 
                                    value={product.hsn_code}
                                    onChange={handleChange}
                                    placeholder="e.g., 3101"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">GST Rate (%)</label>
                                <select name="gst_rate" value={product.gst_rate} onChange={handleChange}>
                                    <option value="0">0%</option>
                                    <option value="5">5%</option>
                                    <option value="12">12%</option>
                                    <option value="18">18%</option>
                                    <option value="28">28%</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stock Information */}
                <div className="card form-card">
                    <div className="card-header">
                        <h2 className="card-title"><i className="fas fa-warehouse"></i> Stock Information</h2>
                    </div>
                    <div className="card-body">
                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Current Stock</label>
                                <input 
                                    type="number" 
                                    name="current_stock" 
                                    value={product.current_stock}
                                    onChange={handleChange}
                                    min="0"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Minimum Stock Level</label>
                                <input 
                                    type="number" 
                                    name="min_stock_level" 
                                    value={product.min_stock_level}
                                    onChange={handleChange}
                                    min="0"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Form Actions */}
                <div className="form-actions">
                    <button type="button" className="btn btn-secondary" onClick={() => navigate('/products')}>
                        <i className="fas fa-times"></i> Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                        <i className="fas fa-save"></i> {saving ? 'Saving...' : (isEditMode ? 'Update Product' : 'Create Product')}
                    </button>
                </div>
            </form>
        </Layout>
    );
};

export default CreateProduct;
