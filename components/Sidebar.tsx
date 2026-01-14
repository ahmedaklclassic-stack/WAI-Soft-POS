
import React from 'react';
import { NavLink } from 'react-router-dom';

interface SidebarProps {
  isOpen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen }) => {
  const menuItems = [
    { path: '/', icon: 'fa-gauge', label: 'لوحة التحكم' },
    { path: '/pos', icon: 'fa-cash-register', label: 'نقطة البيع (POS)' },
    { path: '/inventory', icon: 'fa-boxes-stacked', label: 'المخزن والمنتجات' },
    { path: '/reports', icon: 'fa-chart-line', label: 'التقارير' },
    { path: '/settings', icon: 'fa-gear', label: 'الإعدادات' },
  ];

  return (
    <aside className={`${isOpen ? 'w-64' : 'w-0 overflow-hidden'} transition-all duration-300 bg-white border-l h-full shadow-sm`}>
      <div className="p-6">
        <div className="mb-8 flex flex-col items-center">
          <img src="https://picsum.photos/100/100" className="w-20 h-20 rounded-xl mb-3 shadow-md border" alt="Business Logo" />
          <h2 className="font-bold text-gray-800">نشاطي التجاري</h2>
        </div>
        
        <nav className="space-y-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => 
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive ? 'bg-blue-50 text-blue-600 border-r-4 border-blue-600' : 'text-gray-600 hover:bg-gray-50'
                }`
              }
            >
              <i className={`fa-solid ${item.icon} w-6`}></i>
              <span className="font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
