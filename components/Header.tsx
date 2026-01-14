
import React, { useState, useRef, useEffect } from 'react';

interface HeaderProps {
  onToggleSidebar: () => void;
  lowStockCount?: number;
}

const Header: React.FC<HeaderProps> = ({ onToggleSidebar, lowStockCount = 2 }) => {
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  
  // بيانات محاكاة لتنبيهات تغيير الأسعار
  const [priceAlerts] = useState([
    { id: 'pa1', productName: 'ماوس لاسلكي', oldPrice: 120, newPrice: 150, time: 'منذ دقيقة' }
  ]);

  const totalNotifs = lowStockCount + priceAlerts.length;
  
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) setIsNotifOpen(false);
      if (userRef.current && !userRef.current.contains(event.target as Node)) setIsUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    if (window.confirm('هل أنت متأكد من رغبتك في تسجيل الخروج؟')) {
      window.location.reload();
    }
  };

  return (
    <header className="bg-white border-b h-16 flex items-center justify-between px-6 z-50 text-right">
      <div className="flex items-center gap-4">
        <button onClick={onToggleSidebar} className="text-gray-600 hover:text-blue-600 transition-colors">
          <i className="fa-solid fa-bars text-xl"></i>
        </button>
        <h1 className="text-xl font-bold text-gray-800">WAI-Soft <span className="text-blue-600">POS</span></h1>
      </div>
      
      <div className="flex items-center gap-4">
        {/* Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button 
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${totalNotifs > 0 ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-gray-50 text-gray-400'}`}
          >
            <i className={`fa-solid fa-bell ${totalNotifs > 0 ? 'animate-pulse' : ''}`}></i>
          </button>
          {totalNotifs > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white">
              {totalNotifs}
            </span>
          )}
          
          {isNotifOpen && (
            <div className="absolute left-0 mt-3 w-80 bg-white border border-gray-100 shadow-2xl rounded-2xl p-4 animate-in slide-in-from-top-2">
              <div className="flex justify-between items-center mb-4 border-b pb-2">
                <p className="text-sm font-black text-gray-800">تنبيهات النظام</p>
                <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold">نشط</span>
              </div>
              
              <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
                {/* Price Alerts Section */}
                {priceAlerts.length > 0 && (
                  <div>
                    <p className="text-[10px] text-gray-400 font-black uppercase mb-2">تغيير الأسعار</p>
                    {priceAlerts.map(alert => (
                      <div key={alert.id} className="flex items-center gap-3 p-3 bg-amber-50 rounded-xl border border-amber-100 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center text-xs"><i className="fa-solid fa-tags"></i></div>
                        <div className="flex-1">
                          <p className="text-xs font-black text-gray-800">{alert.productName}</p>
                          <p className="text-[10px] text-amber-700 font-bold">
                            تغير: <span className="line-through opacity-50">{alert.oldPrice}</span> ← <span className="font-black">{alert.newPrice} ج.م</span>
                          </p>
                        </div>
                        <span className="text-[8px] text-gray-400 font-bold">{alert.time}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Stock Alerts Section */}
                <div>
                  <p className="text-[10px] text-gray-400 font-black uppercase mb-2">المخزون</p>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100 cursor-pointer hover:bg-red-50/50 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center text-xs"><i className="fa-solid fa-box"></i></div>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-gray-800">لاب توب ديل</p>
                      <p className="text-[10px] text-gray-500 font-bold">المخزون المتبقي: 10 فقط</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <button onClick={() => setIsNotifOpen(false)} className="w-full mt-4 text-[10px] text-blue-600 font-black uppercase text-center hover:underline">عرض كافة السجلات</button>
            </div>
          )}
        </div>

        <div className="h-8 w-[1px] bg-gray-100 mx-2"></div>

        {/* User Profile Dropdown */}
        <div className="relative" ref={userRef}>
          <button 
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-3 text-gray-700 hover:bg-gray-50 p-1 pr-3 rounded-xl transition-all border border-transparent hover:border-gray-100"
          >
            <div className="hidden md:block text-right">
              <p className="text-xs font-black text-gray-900">مدير النظام</p>
              <p className="text-[10px] text-green-600 font-bold">متصل الآن</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-100">
              <i className="fa-solid fa-user-tie"></i>
            </div>
          </button>

          {isUserMenuOpen && (
            <div className="absolute left-0 mt-3 w-56 bg-white border border-gray-100 shadow-2xl rounded-2xl overflow-hidden animate-in slide-in-from-top-2">
              <div className="p-4 bg-blue-50 border-b">
                <p className="text-xs font-black text-blue-900">أهلاً بك، أدمن</p>
                <p className="text-[10px] text-blue-600 font-bold">معرف النشاط: #WAI-1234</p>
              </div>
              <div className="p-2">
                <button 
                  onClick={() => { setShowProfileModal(true); setIsUserMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-xs font-black text-gray-700 hover:bg-blue-50 hover:text-blue-700 rounded-lg transition-all text-right group"
                >
                  <i className="fa-solid fa-id-card text-blue-500 w-4 group-hover:scale-110 transition-transform"></i>
                  الملف الشخصي
                </button>
                <div className="h-[1px] bg-gray-100 my-1 mx-2"></div>
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-xs font-black text-red-600 hover:bg-red-50 rounded-lg transition-all text-right"
                >
                  <i className="fa-solid fa-right-from-bracket w-4"></i>
                  تسجيل الخروج
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Profile Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setShowProfileModal(false)}></div>
          <div className="relative bg-white rounded-3xl shadow-2xl max-w-sm w-full p-8 animate-in zoom-in duration-200">
            <div className="w-20 h-20 bg-blue-600 text-white rounded-2xl flex items-center justify-center text-3xl mx-auto mb-6 shadow-xl">
              <i className="fa-solid fa-user-tie"></i>
            </div>
            <h3 className="text-xl font-black text-center text-gray-800 mb-2">بيانات مدير النظام</h3>
            <div className="space-y-4 mb-8">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-[10px] text-gray-400 font-black uppercase mb-1">الاسم الكامل</p>
                <p className="font-bold text-gray-800">أحمد محمد - أدمن رئيسي</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-[10px] text-gray-400 font-black uppercase mb-1">البريد الإلكتروني</p>
                <p className="font-bold text-gray-800">admin@wai-soft.com</p>
              </div>
            </div>
            <button 
              onClick={() => setShowProfileModal(false)}
              className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black shadow-lg hover:bg-blue-700 transition-all active:scale-95"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
