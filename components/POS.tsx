
import React, { useState, useRef, useEffect } from 'react';
import { Product, CartItem, ProductType, Customer } from '../types';

const MOCK_PRODUCTS: Product[] = [
  { id: '1', name: 'ثوب قماش قطني', sku: 'FAB-01', barcode: '123456', type: ProductType.VARIABLE, costPrice: 100, unitPrice: 150, stock: 50, categoryId: '1', unitOfMeasure: 'متر', isFractional: true },
  { id: '2', name: 'ماوس لاسلكي', sku: 'MS-02', barcode: '789012', type: ProductType.STANDARD, costPrice: 200, unitPrice: 450, stock: 50, categoryId: '1', unitOfMeasure: 'قطعة' },
  { id: '3', name: 'طقم مكتب مجمع', sku: 'SET-01', barcode: '789012', type: ProductType.BUNDLE, costPrice: 500, unitPrice: 750, stock: 5, categoryId: '2', laborCost: 50, unitOfMeasure: 'طقم' },
  { id: '4', name: 'خدمة خياطة مخصصة', sku: 'SRV-01', barcode: '000001', type: ProductType.SERVICE, costPrice: 0, unitPrice: 200, stock: 100, categoryId: '3', unitOfMeasure: 'ساعة' },
];

const MOCK_CUSTOMERS: Customer[] = [
  { id: 'c1', name: 'أحمد محمد علي', phone: '01012345678', totalSpent: 15400, balance: 2500, lastVisit: Date.now() },
  { id: 'c2', name: 'سارة محمود', phone: '01198765432', totalSpent: 8200, balance: 0, lastVisit: Date.now() },
];

const POS: React.FC = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [isQuickAddCustomerOpen, setIsQuickAddCustomerOpen] = useState(false);
  const [amountPaid, setAmountPaid] = useState<number>(0);
  
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '' });
  const customerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (customerRef.current && !customerRef.current.contains(e.target as Node)) {
        setShowCustomerDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredCustomers = MOCK_CUSTOMERS.filter(c => 
    c.name.includes(customerSearch) || c.phone.includes(customerSearch)
  );

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1, discount: 0 }];
    });
  };

  const updateQuantityDelta = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const step = item.product.isFractional ? 0.5 : 1;
        const newQty = Math.max(0, item.quantity + (delta * step));
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const calculateSubtotal = () => cart.reduce((sum, item) => sum + (item.product.unitPrice * item.quantity), 0);
  const calculateTax = () => calculateSubtotal() * 0.14; 
  const calculateTotal = () => calculateSubtotal() + calculateTax();

  const handleCheckoutClick = () => {
    if (cart.length === 0) return;
    setAmountPaid(calculateTotal());
    setIsPaymentModalOpen(true);
  };

  const handleQuickAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    const customer: Customer = {
      id: `c${Date.now()}`,
      name: newCustomer.name,
      phone: newCustomer.phone,
      totalSpent: 0,
      balance: 0,
      lastVisit: Date.now()
    };
    setSelectedCustomer(customer);
    setIsQuickAddCustomerOpen(false);
    setCustomerSearch('');
    setNewCustomer({ name: '', phone: '' });
  };

  const resetOrder = () => {
    setCart([]);
    setSelectedCustomer(null);
    setIsSuccessModalOpen(false);
    setAmountPaid(0);
    setCustomerSearch('');
  };

  const remainingBalance = calculateTotal() - amountPaid;

  return (
    <div className="flex flex-col lg:flex-row h-full overflow-hidden text-right bg-gray-50/30">
      {/* Products Area */}
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Product Search */}
          <div className="relative group">
            <i className="fa-solid fa-magnifying-glass absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors"></i>
            <input 
              type="text" 
              placeholder="ابحث عن منتج بالاسم أو الباركود..." 
              className="w-full pr-12 pl-4 py-3.5 rounded-2xl border border-gray-100 shadow-sm outline-none focus:ring-2 focus:ring-blue-500 font-bold bg-white transition-all text-gray-800" 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
            />
          </div>
          
          {/* SMART CUSTOMER SEARCH */}
          <div className="relative" ref={customerRef}>
            <div className="relative flex gap-2">
              <div className="relative flex-1 group">
                <i className="fa-solid fa-user-plus absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors"></i>
                <input 
                  type="text" 
                  placeholder={selectedCustomer ? selectedCustomer.name : "بحث عن عميل أو تسجيل جديد..."}
                  className={`w-full pr-12 pl-4 py-3.5 rounded-2xl border shadow-sm outline-none focus:ring-2 focus:ring-blue-500 font-bold transition-all ${selectedCustomer ? 'bg-blue-50 border-blue-200 text-blue-800' : 'bg-white border-gray-100 text-gray-800'}`}
                  value={customerSearch}
                  onFocus={() => setShowCustomerDropdown(true)}
                  onChange={(e) => {
                    setCustomerSearch(e.target.value);
                    setShowCustomerDropdown(true);
                    if (selectedCustomer) setSelectedCustomer(null);
                  }}
                />
              </div>
              {selectedCustomer && (
                <button 
                  onClick={() => setSelectedCustomer(null)}
                  className="w-14 bg-red-50 text-red-600 rounded-2xl border border-red-100 hover:bg-red-600 hover:text-white transition-all flex items-center justify-center shadow-sm"
                  title="تحويل لعميل نقدي"
                >
                  <i className="fa-solid fa-user-slash"></i>
                </button>
              )}
            </div>

            {showCustomerDropdown && (customerSearch || !selectedCustomer) && (
              <div className="absolute top-full right-0 left-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden animate-in slide-in-from-top-2">
                <div className="max-h-60 overflow-y-auto">
                  {filteredCustomers.length > 0 ? filteredCustomers.map(c => (
                    <button 
                      key={c.id}
                      onClick={() => {
                        setSelectedCustomer(c);
                        setShowCustomerDropdown(false);
                        setCustomerSearch('');
                      }}
                      className="w-full p-4 flex items-center justify-between hover:bg-blue-50 transition-colors text-right border-b last:border-0 border-gray-50 group"
                    >
                      <div className="flex items-center gap-3 text-gray-800">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs group-hover:bg-blue-600 group-hover:text-white transition-colors">
                          <i className="fa-solid fa-user"></i>
                        </div>
                        <div>
                          <p className="font-black text-gray-900 text-sm group-hover:text-blue-900">{c.name}</p>
                          <p className="text-[10px] text-gray-500 font-bold">{c.phone}</p>
                        </div>
                      </div>
                      {c.balance > 0 && <span className="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-black">مدين: {c.balance}</span>}
                    </button>
                  )) : (
                    <div className="p-8 text-center bg-gray-50/50">
                      <p className="text-gray-500 text-sm font-bold mb-4">لا يوجد عميل بهذا الاسم</p>
                      <button 
                        onClick={() => {
                          setIsQuickAddCustomerOpen(true);
                          setShowCustomerDropdown(false);
                        }}
                        className="bg-blue-600 text-white px-6 py-2 rounded-xl font-black text-xs shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95"
                      >
                        + تسجيل عميل جديد الآن
                      </button>
                    </div>
                  )}
                </div>
                <div className="bg-gray-100 p-3 border-t border-gray-200">
                  <button 
                    onClick={() => {
                      setSelectedCustomer(null);
                      setShowCustomerDropdown(false);
                      setCustomerSearch('');
                    }}
                    className="w-full py-2 text-[10px] font-black text-gray-500 hover:text-blue-700 transition-colors"
                  >
                    استمرار كـ عميل نقدي (افتراضي)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
          {MOCK_PRODUCTS.filter(p => p.name.includes(search)).map(product => (
            <button key={product.id} onClick={() => addToCart(product)} className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-2xl hover:border-blue-200 hover:-translate-y-1 transition-all text-right group relative">
              <div className={`aspect-square rounded-3xl mb-4 flex items-center justify-center text-4xl ${product.type === ProductType.BUNDLE ? 'bg-purple-50 text-purple-200' : 'bg-blue-50 text-blue-200'}`}>
                <i className={`fa-solid ${product.type === ProductType.VARIABLE ? 'fa-scroll' : 'fa-box'}`}></i>
              </div>
              <h3 className="font-black text-gray-800 mb-1 group-hover:text-blue-600 transition-colors">{product.name}</h3>
              <div className="flex justify-between items-center mt-3 border-t border-gray-50 pt-3">
                <span className="text-blue-600 font-black">{product.unitPrice} <span className="text-[10px] opacity-60">/{product.unitOfMeasure}</span></span>
                <span className="text-[10px] font-black bg-gray-50 px-2 py-1 rounded-lg text-gray-400 italic">مخزون: {product.stock}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Cart Panel */}
      <div className="w-full lg:w-[420px] bg-white border-r flex flex-col shadow-2xl z-20">
        <div className="p-6 border-b flex justify-between items-center bg-gray-50/80">
          <div className="flex flex-col">
            <h2 className="font-black text-gray-800 flex items-center gap-2">
              <i className="fa-solid fa-receipt text-blue-600"></i> فاتورة نشطة
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg ${selectedCustomer ? 'bg-blue-100 text-blue-800 border border-blue-200' : 'bg-gray-100 text-gray-600 border border-gray-200'}`}>
                <i className="fa-solid fa-user ml-1 text-xs"></i>
                العميل: {selectedCustomer?.name || 'نقدي (عام)'}
              </span>
            </div>
          </div>
          <button onClick={() => setCart([])} className="text-gray-400 hover:text-red-600 text-sm font-bold transition-colors">مسح</button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length > 0 ? cart.map(item => (
            <div key={item.product.id} className="p-4 bg-gray-50 rounded-[1.5rem] border border-gray-100 relative group animate-in slide-in-from-right duration-200">
              <div className="flex justify-between items-start mb-4">
                <h4 className="font-black text-gray-800 group-hover:text-blue-600 transition-colors">{item.product.name}</h4>
                <button onClick={() => removeFromCart(item.product.id)} className="text-gray-300 hover:text-red-500 transition-colors"><i className="fa-solid fa-circle-xmark"></i></button>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center bg-white rounded-xl border border-gray-100 p-1 shadow-sm">
                  <button onClick={() => updateQuantityDelta(item.product.id, 1)} className="w-8 h-8 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"><i className="fa-solid fa-plus text-[10px]"></i></button>
                  <input 
                    type="number" 
                    className="w-16 text-center font-black text-gray-800 outline-none bg-transparent"
                    value={item.quantity}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value) || 0;
                      setCart(prev => prev.map(i => i.product.id === item.product.id ? {...i, quantity: val} : i));
                    }}
                  />
                  <button onClick={() => updateQuantityDelta(item.product.id, -1)} className="w-8 h-8 rounded-lg text-red-600 hover:bg-red-50 transition-colors"><i className="fa-solid fa-minus text-[10px]"></i></button>
                </div>
                <div className="text-left font-black text-blue-600">
                  {(item.product.unitPrice * item.quantity).toFixed(2)} ج.م
                </div>
              </div>
            </div>
          )) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-300 opacity-60">
              <i className="fa-solid fa-cart-arrow-down text-6xl mb-4"></i>
              <p className="font-black">بانتظار إضافة أصناف...</p>
            </div>
          )}
        </div>

        <div className="p-8 bg-gray-50 border-t space-y-3">
          <div className="flex justify-between text-gray-500 font-bold text-sm">
            <span>المجموع:</span>
            <span>{calculateSubtotal().toLocaleString()} ج.م</span>
          </div>
          <div className="flex justify-between text-3xl font-black text-gray-900 pt-3">
            <span>الصافي:</span>
            <span>{calculateTotal().toLocaleString()} <span className="text-sm">ج.م</span></span>
          </div>
          <button 
            disabled={cart.length === 0}
            onClick={handleCheckoutClick}
            className="w-full py-5 bg-blue-600 text-white rounded-[1.5rem] font-black shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95 flex items-center justify-center gap-3 text-lg mt-4 disabled:opacity-50"
          >
            دفع وتحصيل (F12)
          </button>
        </div>
      </div>

      {/* QUICK ADD CUSTOMER MODAL (Daylight Theme Improved) */}
      {isQuickAddCustomerOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-blue-900/10 backdrop-blur-md animate-in fade-in" onClick={() => setIsQuickAddCustomerOpen(false)}></div>
          <div className="relative bg-white rounded-[2.5rem] shadow-3xl max-w-md w-full p-10 animate-in zoom-in duration-300 border border-blue-50">
            <div className="flex items-center gap-4 mb-8 border-r-4 border-blue-600 pr-4">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-xl shadow-inner">
                <i className="fa-solid fa-user-plus"></i>
              </div>
              <div>
                <h3 className="text-xl font-black text-gray-800">تسجيل عميل سريع</h3>
                <p className="text-xs text-gray-400 font-bold">إضافة بيانات العميل لقاعدة البيانات</p>
              </div>
            </div>
            
            <form onSubmit={handleQuickAddCustomer} className="space-y-6">
              <div className="group">
                <label className="block text-xs font-black text-gray-500 mb-2 uppercase tracking-wide group-focus-within:text-blue-600 transition-colors">اسم العميل بالكامل</label>
                <div className="relative">
                   <i className="fa-solid fa-signature absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-blue-500 transition-colors"></i>
                   <input 
                    required 
                    type="text" 
                    className="w-full pr-12 pl-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 font-bold text-gray-800 transition-all"
                    placeholder="مثال: محمد أحمد علي"
                    value={newCustomer.name}
                    onChange={e => setNewCustomer({...newCustomer, name: e.target.value})}
                    autoFocus
                  />
                </div>
              </div>
              
              <div className="group">
                <label className="block text-xs font-black text-gray-500 mb-2 uppercase tracking-wide group-focus-within:text-blue-600 transition-colors">رقم الهاتف</label>
                <div className="relative">
                   <i className="fa-solid fa-mobile-screen-button absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-blue-500 transition-colors"></i>
                   <input 
                    required 
                    type="tel" 
                    className="w-full pr-12 pl-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 font-bold text-gray-800 text-left transition-all"
                    placeholder="01xxxxxxxxx"
                    value={newCustomer.phone}
                    onChange={e => setNewCustomer({...newCustomer, phone: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsQuickAddCustomerOpen(false)} className="flex-1 py-4 bg-gray-50 text-gray-500 rounded-2xl font-black hover:bg-gray-100 transition-colors">إلغاء</button>
                <button type="submit" className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95">حفظ وتفعيل العميل</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm animate-in fade-in" onClick={() => setIsPaymentModalOpen(false)}></div>
          <div className="relative bg-white rounded-[2.5rem] shadow-3xl max-w-xl w-full p-10 animate-in zoom-in duration-300 border border-gray-50">
            <h3 className="text-2xl font-black text-gray-800 mb-8 flex items-center gap-3">
              <i className="fa-solid fa-cash-register text-green-600"></i> إتمام عملية الدفع
            </h3>
            
            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="bg-gray-50 p-6 rounded-3xl text-center border border-gray-100">
                <p className="text-[10px] text-gray-400 font-black uppercase mb-1">المبلغ الإجمالي</p>
                <p className="text-2xl font-black text-gray-900">{calculateTotal().toLocaleString()} ج.م</p>
              </div>
              <div className={`p-6 rounded-3xl text-center border transition-colors ${remainingBalance > 0 ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
                <p className="text-[10px] text-gray-400 font-black uppercase mb-1">المتبقي (مديونية)</p>
                <p className={`text-2xl font-black ${remainingBalance > 0 ? 'text-red-700' : 'text-green-700'}`}>{remainingBalance.toLocaleString()} ج.م</p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-black text-gray-600 mb-3">المبلغ النقدي المستلم</label>
                <div className="relative">
                  <input 
                    type="number" 
                    className="w-full px-6 py-4 bg-blue-50 border-2 border-blue-100 rounded-2xl outline-none focus:border-blue-500 font-black text-2xl text-left text-blue-900"
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(Number(e.target.value))}
                    autoFocus
                  />
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 text-blue-600 font-bold">ج.م</span>
                </div>
              </div>

              {!selectedCustomer && amountPaid < calculateTotal() && (
                <div className="p-5 bg-amber-50 rounded-2xl border border-amber-100 flex gap-4 animate-in slide-in-from-right">
                  <i className="fa-solid fa-user-shield text-amber-600 text-xl mt-1"></i>
                  <div>
                    <p className="text-xs text-amber-900 font-black mb-1 italic">لا يمكن الدفع جزئياً لعميل نقدي</p>
                    <p className="text-[10px] text-amber-700 font-bold leading-relaxed">لسداد جزء من المبلغ وترك الباقي ديناً، يرجى تسجيل العميل أولاً لضمان إمكانية المتابعة المالية لاحقاً.</p>
                  </div>
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <button onClick={() => setIsPaymentModalOpen(false)} className="flex-1 py-4 bg-gray-50 text-gray-500 rounded-2xl font-black hover:bg-gray-100 transition-colors">رجوع</button>
                <button 
                  disabled={!selectedCustomer && amountPaid < calculateTotal()}
                  onClick={() => { setIsPaymentModalOpen(false); setIsSuccessModalOpen(true); }}
                  className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all disabled:opacity-50"
                >
                  تأكيد وطباعة الفاتورة
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {isSuccessModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-blue-900/20 backdrop-blur-md animate-in fade-in"></div>
          <div className="relative bg-white rounded-[3rem] shadow-3xl max-w-md w-full p-12 text-center animate-in slide-in-from-bottom-12 duration-500 border border-blue-50">
            <div className="w-24 h-24 bg-green-50 text-green-600 rounded-full flex items-center justify-center text-5xl mx-auto mb-8 shadow-inner border border-green-100">
              <i className="fa-solid fa-check"></i>
            </div>
            <h3 className="text-3xl font-black text-gray-800 mb-2">نجحت العملية!</h3>
            <p className="text-gray-500 font-bold mb-10 italic">تم تسجيل المعاملة وتحديث المخزون</p>
            
            <div className="space-y-4">
              <button onClick={resetOrder} className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all text-lg active:scale-95">
                فاتورة جديدة (Enter)
              </button>
              <button onClick={resetOrder} className="w-full py-5 bg-gray-50 text-gray-500 rounded-2xl font-black hover:bg-gray-100 transition-all active:scale-95">
                إنهاء العملية
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default POS;
