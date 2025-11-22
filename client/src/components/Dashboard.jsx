import { Download, Filter, Plus, Search, Upload } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api';
import HistorySidebar from './HistorySidebar';
import ProductTable from './ProductTable';

const Dashboard = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [refresh, setRefresh] = useState(false); // To trigger re-fetches
  const [selectedProduct, setSelectedProduct] = useState(null); // For Sidebar

  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        let url = '/products';
        if (search) url = `/products/search?name=${search}`;

        const res = await api.get(url);
        let data = res.data;

        if (category) {
          data = data.filter(p => p.category === category);
        }
        setProducts(data);
      } catch (err) {
        console.error(err);
        toast.error("Failed to fetch products");
      }
    };
    const delayDebounce = setTimeout(fetchProducts, 300); // Debounce search
    return () => clearTimeout(delayDebounce);
  }, [search, category, refresh]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/products/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success(`Imported: ${res.data.added}, Skipped: ${res.data.skipped}`);
      setRefresh(!refresh); // Refresh table
    } catch (err) {
      toast.error("Import failed");
    }
    e.target.value = null;
  };

  const handleExport = () => {
    window.open('http://localhost:5000/api/products/export', '_blank');
  };

  return (
    <div className="dashboard">
      {/* Header Section */}
      <header className="dashboard-header">
        <h1>Inventory Manager</h1>

        <div className="controls">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-box">
            <Filter size={18} />
            <select onChange={(e) => setCategory(e.target.value)} value={category}>
              <option value="">All Categories</option>
              <option value="Electronics">Electronics</option>
              <option value="Clothing">Clothing</option>
              <option value="Grocery">Grocery</option>
            </select>
          </div>

          <div className="action-buttons">
            <input
              type="file"
              ref={fileInputRef}
              style={{display: 'none'}}
              accept=".csv"
              onChange={handleFileUpload}
            />
            <button className="btn btn-outline" onClick={() => fileInputRef.current.click()}>
              <Upload size={16} /> Import
            </button>
            <button className="btn btn-outline" onClick={handleExport}>
              <Download size={16} /> Export
            </button>
            <button className="btn btn-primary" onClick={() => toast.info("Create Modal is Optional for this MVP")}>
              <Plus size={16} /> Add Product
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-content">
        <ProductTable
          products={products}
          onUpdate={() => setRefresh(!refresh)}
          onSelectProduct={setSelectedProduct}
        />
      </main>

      {selectedProduct && (
        <HistorySidebar
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
};

export default Dashboard;
