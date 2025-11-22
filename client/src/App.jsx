import React from 'react';
import Dashboard from './components/Dashboard';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

function App() {
  return (
    <div className="app-container">
      <ToastContainer position="top-right" autoClose={3000} />
      <Dashboard />
    </div>
  );
}

export default App;
