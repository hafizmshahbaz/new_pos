import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { 
  LayoutDashboard, ShoppingCart, Package, Users, 
  FileText, TrendingUp, Settings, Info, Search, Plus, Trash2, X, Layers
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Isko change karen:
const API_URL = "http://127.0.0.1:8000";

// --- SIDEBAR COMPONENT ---
const Sidebar = () => {
  const location = useLocation();
  const menuItems = [
    { icon: <LayoutDashboard size={20}/>, label: "Dashboard", path: "/" },
    { icon: <ShoppingCart size={20}/>, label: "POS / Billing", path: "/pos" },
    { icon: <Package size={20}/>, label: "Products", path: "/products" },
    { icon: <Users size={20}/>, label: "Customers", path: "/customers" },
    { icon: <FileText size={20}/>, label: "Orders", path: "/orders" },
    { icon: <TrendingUp size={20}/>, label: "Reports", path: "/reports" },
    { icon: <Settings size={20}/>, label: "Settings", path: "/settings" },
  ];

  return (
    <div className="w-64 bg-[#1e293b] text-white flex flex-col h-screen sticky top-0">
      <div className="p-6 flex items-center gap-3 border-b border-gray-700">
        <div className="bg-blue-600 p-2 rounded-lg"><ShoppingCart size={24}/></div>
        <h1 className="text-xl font-bold italic">Timeline POS</h1>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map(item => (
          <Link 
            key={item.path} 
            to={item.path} 
            className={`flex items-center gap-3 p-3 rounded-lg transition ${location.pathname === item.path ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-700 hover:text-white'}`}
          >
            {item.icon} <span className="text-sm font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-gray-700 bg-[#0f172a]">
        <p className="text-sm font-semibold">Administrator</p>
        <p className="text-xs text-gray-400">Admin</p>
      </div>
    </div>
  );
};

// --- PAGE 1: DASHBOARD ---
const Dashboard = () => {
  const [stats, setStats] = useState({ today_sales: 0, total_orders: 0, customers: 0, low_stock: 0 });
  useEffect(() => {
    axios.get(`${API_URL}/dashboard/stats`).then(res => setStats(res.data));
  }, []);

  return (
    <div className="p-8 space-y-8 flex-1 bg-slate-50 min-h-screen">
      <h2 className="text-2xl font-bold">Dashboard</h2>
      <div className="grid grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
           <p className="text-xs text-slate-400 font-bold">TODAY SALES</p>
           <h3 className="text-2xl font-black text-blue-600">Rs.{stats.today_sales}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
           <p className="text-xs text-slate-400 font-bold">TOTAL ORDERS</p>
           <h3 className="text-2xl font-black">{stats.total_orders}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
           <p className="text-xs text-slate-400 font-bold">CUSTOMERS</p>
           <h3 className="text-2xl font-black">{stats.customers}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
           <p className="text-xs text-slate-400 font-bold text-orange-500">LOW STOCK</p>
           <h3 className="text-2xl font-black text-orange-500">{stats.low_stock}</h3>
        </div>
      </div>
    </div>
  );
};

// --- PAGE 2: POS BILLING ---
const POSBilling = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);

  useEffect(() => {
    axios.get(`${API_URL}/products`).then(res => setProducts(res.data));
  }, []);

  const addToCart = (p) => {
    const ex = cart.find(i => i.id === p.id);
    if(ex) setCart(cart.map(i => i.id === p.id ? {...i, q: i.q + 1} : i));
    else setCart([...cart, {...p, q: 1}]);
  };

  const placeOrder = async () => {
    const total = cart.reduce((a, b) => a + (b.sale_price * b.q), 0);
    await axios.post(`${API_URL}/orders`, {
      items: cart.map(i => ({ product_id: i.id, quantity: i.q })),
      total_price: total,
      customer_name: "Walk-in"
    });
    alert("Order Placed!");
    setCart([]);
  };

  return (
    <div className="flex flex-1 h-screen bg-slate-50 overflow-hidden">
      <div className="flex-1 p-6 overflow-y-auto">
        <h2 className="text-2xl font-bold mb-4">POS / Billing</h2>
        <div className="grid grid-cols-4 gap-4">
          {products.map(p => (
            <div key={p.id} onClick={() => addToCart(p)} className="bg-white p-4 rounded-2xl border hover:border-blue-500 cursor-pointer shadow-sm">
              <h4 className="font-bold text-sm">{p.name}</h4>
              <p className="text-blue-600 font-black">Rs.{p.sale_price}</p>
              <p className="text-[10px] text-gray-400 uppercase">Stock: {p.stock_quantity}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="w-96 bg-white border-l p-6 flex flex-col shadow-2xl">
        <h3 className="font-bold text-xl mb-4">Cart</h3>
        <div className="flex-1 overflow-y-auto">
          {cart.map(item => (
            <div key={item.id} className="flex justify-between border-b py-3">
              <span className="text-sm font-medium">{item.name} x {item.q}</span>
              <span className="font-bold">Rs.{item.sale_price * item.q}</span>
            </div>
          ))}
        </div>
        <div className="pt-4 border-t">
          <div className="flex justify-between text-2xl font-black mb-4">
            <span>Total</span>
            <span className="text-blue-600">Rs.{cart.reduce((a, b) => a + (b.sale_price * b.q), 0)}</span>
          </div>
          <button onClick={placeOrder} className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold">Place Order</button>
        </div>
      </div>
    </div>
  );
};

// --- APP MAIN ROUTER ---
export default function App() {
  return (
    <Router>
      <div className="flex font-sans">
        <Sidebar />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/pos" element={<POSBilling />} />
          <Route path="/products" element={<div className="p-8">Products Page Code (Copy from Previous response)</div>} />
          {/* Baqi pages ke liye bhi isi tarah routes add karen */}
        </Routes>
      </div>
    </Router>
  );
}