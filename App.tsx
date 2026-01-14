
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import POS from './components/POS';
import Inventory from './components/Inventory';
import Settings from './components/Settings';
import Reports from './components/Reports';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

const App: React.FC = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  return (
    <Router>
      <div className="flex h-screen overflow-hidden text-right" dir="rtl">
        <Sidebar isOpen={isSidebarOpen} />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header onToggleSidebar={() => setSidebarOpen(!isSidebarOpen)} />
          
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/pos" element={<POS />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </main>
          
          <footer className="bg-white border-t py-2 px-4 text-xs text-gray-500 flex justify-between items-center">
            <div>WAI-Soft POS v1.0</div>
            <div>&copy; 2026 WAI-Soft - 01019399993</div>
          </footer>
        </div>
      </div>
    </Router>
  );
}

export default App;
