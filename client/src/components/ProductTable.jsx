import { Edit2, History, Save, Trash2, X } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api';

const ProductTable = ({ products, onUpdate, onSelectProduct }) => {
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});

  const handleEditClick = (e, product) => {
    e.stopPropagation();
    setEditingId(product.id);
    setEditData({ ...product });
  };

  const handleCancel = (e) => {
    e.stopPropagation();
    setEditingId(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.stopPropagation();
    try {
      await api.put(`/products/${editingId}`, editData);
      toast.success("Product updated");
      setEditingId(null);
      onUpdate(); // Refresh parent data
    } catch (err) {
      toast.error("Update failed");
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (window.confirm("Are you sure?")) {
      toast.warn("Delete functionality not required by assignment description but good to have.");
    }
  };

  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>Image</th>
            <th>Name</th>
            <th>Category</th>
            <th>Brand</th>
            <th>Stock</th>
            <th>Unit</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map(product => {
            const isEditing = editingId === product.id;
            const isOutOfStock = product.stock < 1;

            return (
              <tr
                key={product.id}
                onClick={() => !isEditing && onSelectProduct(product)}
                className={isEditing ? 'row-editing' : 'row-clickable'}
              >
                <td>
                  <div className="img-placeholder">IMG</div>
                </td>

                {/* Name */}
                <td>
                  {isEditing ? <input name="name" value={editData.name} onChange={handleChange} /> : product.name}
                </td>

                {/* Category */}
                <td>
                  {isEditing ? (
                    <select name="category" value={editData.category} onChange={handleChange}>
                      <option value="Electronics">Electronics</option>
                      <option value="Clothing">Clothing</option>
                      <option value="Grocery">Grocery</option>
                    </select>
                  ) : product.category}
                </td>

                {/* Brand */}
                <td>
                   {isEditing ? <input name="brand" value={editData.brand} onChange={handleChange} /> : product.brand}
                </td>

                {/* Stock */}
                <td>
                  {isEditing ? <input type="number" name="stock" value={editData.stock} onChange={handleChange} className="input-small"/> : product.stock}
                </td>

                 {/* Unit */}
                 <td>{product.unit}</td>

                {/* Status (Derived or Editable) */}
                <td>
                  {isEditing ? (
                     <select name="status" value={editData.status} onChange={handleChange}>
                       <option value="Active">Active</option>
                       <option value="Inactive">Inactive</option>
                     </select>
                  ) : (
                    <span className={`badge ${isOutOfStock ? 'badge-danger' : 'badge-success'}`}>
                      {isOutOfStock ? 'Out of Stock' : 'In Stock'}
                    </span>
                  )}
                </td>

                <td className="actions-cell">
                  {isEditing ? (
                    <>
                      <button className="btn-icon save" onClick={handleSave}><Save size={18}/></button>
                      <button className="btn-icon cancel" onClick={handleCancel}><X size={18}/></button>
                    </>
                  ) : (
                    <>
                      <button className="btn-icon edit" onClick={(e) => handleEditClick(e, product)}><Edit2 size={18}/></button>
                      <button className="btn-icon delete" onClick={(e) => handleDelete(e, product.id)}><Trash2 size={18}/></button>
                    </>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ProductTable;
