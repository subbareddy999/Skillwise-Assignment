import { format } from 'date-fns';
import { X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import api from '../api';

const HistorySidebar = ({ product, onClose }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/products/${product.id}/history`);
        setHistory(res.data);
      } catch (err) {
        console.error("Failed to load history");
      } finally {
        setLoading(false);
      }
    };
    if (product) fetchHistory();
  }, [product]);

  return (
    <div className="sidebar-overlay" onClick={onClose}>
      <div className="sidebar" onClick={(e) => e.stopPropagation()}>
        <div className="sidebar-header">
          <h2>History: {product.name}</h2>
          <button onClick={onClose}><X /></button>
        </div>

        <div className="sidebar-content">
          {loading ? <p>Loading...</p> : (
            <ul className="history-list">
              {history.length === 0 ? <p>No changes recorded.</p> : history.map((log, index) => (
                <li key={index} className="history-item">
                  <div className="history-row">
                    <span className="stock-change">
                      Stock: <b>{log.oldStock}</b> → <b>{log.newStock}</b>
                    </span>
                    <span className="history-date">
                      {format(new Date(log.timestamp), 'MMM dd, HH:mm')}
                    </span>
                  </div>
                  <div className="history-user">
                    By: {log.changedBy || 'System'}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default HistorySidebar;
