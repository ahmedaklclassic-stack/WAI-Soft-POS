
import React, { useState, useMemo } from 'react';
import { Customer, ProductType } from '../types';

interface CustomerReportProps {
  onBack: () => void;
}

type SortKey = 'totalSpent' | 'totalPaid' | 'balance' | null;
type SortDirection = 'asc' | 'desc';

interface TransactionItem {
  productId: string;
  name: string;
  quantity: number;
  type: ProductType;
}

interface Transaction {
  id: string;
  date: number;
  type: 'sale' | 'payment';
  amount: number;
  note?: string;
  items?: TransactionItem[];
}

const INITIAL_MOCK_CUSTOMERS: Customer[] = [
  { id: 'c1', name: 'أحمد محمد علي', phone: '01012345678', totalSpent: 15400, balance: 2500, lastVisit: Date.now() - 86400000 },
  { id: 'c2', name: 'سارة محمود', phone: '01198765432', totalSpent: 8200, balance: 0, lastVisit: Date.now() - 172800000 },
  { id: 'c3', name: 'شركة النور للمقاولات', phone: '01244556677', totalSpent: 45000, balance: 12000, lastVisit: Date.now() - (35 * 86400000) },
  { id: 'c4', name: 'ياسين حسن', phone: '01533221100', totalSpent: 1200, balance: 450, lastVisit: Date.now() - 604800000 },
  { id: 'c5', name: 'منى أحمد القاضي', phone: '01066778899', totalSpent: 3400, balance: 0, lastVisit: Date.now() - 259200000 },
];

const INITIAL_MOCK_TRANSACTIONS: Record<string, Transaction[]> = {
  'c1': [
    { 
      id: 't1', date: Date.now() - 86400000, type: 'sale', amount: 3000, note: 'فاتورة مبيعات #102',
      items: [
        { productId: '1', name: 'لاب توب ديل', quantity: 1, type: ProductType.STANDARD },
        { productId: '2', name: 'ماوس لاسلكي', quantity: 2, type: ProductType.STANDARD }
      ]
    },
    { id: 't2', date: Date.now() - 172800000, type: 'payment', amount: 500, note: 'دفعة نقدية' },
  ],
  'c3': [
    { 
      id: 't3', date: Date.now() - (35 * 86400000), type: 'sale', amount: 15000, note: 'تجهيزات مكتبية وصيانة',
      items: [
        { productId: '4', name: 'كيبورد ميكانيكي', quantity: 5, type: ProductType.STANDARD },
        { productId: '2', name: 'ماوس لاسلكي', quantity: 10, type: ProductType.STANDARD },
        { productId: '3', name: 'صيانة دورية', quantity: 1, type: ProductType.SERVICE }
      ]
    }
  ]
};

const CustomerReport: React.FC<CustomerReportProps> = ({ onBack }) => {
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_MOCK_CUSTOMERS);
  const [transactions] = useState<Record<string, Transaction[]>>(INITIAL_MOCK_TRANSACTIONS);
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: '', end: '' });
  const [viewingProfile, setViewingProfile] = useState<Customer | null>(null);
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection }>({
    key: 'balance',
    direction: 'desc',
  });

  // Highlight matches logic
  const highlightText = (text: string, query: string) => {
    if (!query.trim()) return text;
    const regex = new RegExp(`(${query})`, 'gi');
    const parts = text.split(regex);
    return (
      <>
        {parts.map((part, i) => 
          part.toLowerCase() === query.toLowerCase() 
            ? <span key={i} className="bg-blue-100 text-blue-800 rounded px-0.5 font-bold">{part}</span> 
            : part
        )}
      </>
    );
  };

  const setQuickRange = (type: 'this-month' | 'last-month' | 'this-year' | 'all') => {
    const now = new Date();
    const formatDate = (date: Date) => date.toISOString().split('T')[0];
    let start = '';
    let end = formatDate(now);

    if (type === 'this-month') {
      start = formatDate(new Date(now.getFullYear(), now.getMonth(), 1));
    } else if (type === 'last-month') {
      start = formatDate(new Date(now.getFullYear(), now.getMonth() - 1, 1));
      end = formatDate(new Date(now.getFullYear(), now.getMonth(), 0));
    } else if (type === 'this-year') {
      start = formatDate(new Date(now.getFullYear(), 0, 1));
    } else {
      start = '';
      end = '';
    }
    setDateRange({ start, end });
  };

  const processedCustomers = useMemo(() => {
    let result = customers.map(c => {
      const customerTxs = transactions[c.id] || [];
      const startTime = dateRange.start ? new Date(dateRange.start).getTime() : 0;
      const endTime = dateRange.end ? new Date(dateRange.end).getTime() + 86399999 : Infinity;
      const periodSales = customerTxs.filter(tx => tx.type === 'sale' && tx.date >= startTime && tx.date <= endTime).reduce((sum, tx) => sum + tx.amount, 0);
      const totalPaid = customerTxs.filter(tx => tx.type === 'payment').reduce((sum, tx) => sum + tx.amount, 0);
      
      return {
        ...c,
        displaySales: dateRange.start || dateRange.end ? periodSales : c.totalSpent,
        totalPaid
      };
    }).filter(c => {
      const q = search.toLowerCase();
      return c.name.toLowerCase().includes(q) || c.phone.includes(q);
    });

    if (sortConfig.key) {
      result.sort((a, b) => {
        const valA = (a as any)[sortConfig.key!] || 0;
        const valB = (b as any)[sortConfig.key!] || 0;
        return sortConfig.direction === 'desc' ? valB - valA : valA - valB;
      });
    }
    return result;
  }, [customers, search, dateRange, sortConfig, transactions]);

  const handleSort = (key: SortKey) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc'
    }));
  };

  return (
    <div className="p-6 animate-in fade-in duration-300 text-right" dir="rtl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="w-12 h-12 rounded-2xl bg-white border flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-all shadow-sm">
            <i className="fa-solid fa-arrow-right"></i>
          </button>
          <div>
            <h2 className="text-2xl font-black text-gray-800">تقرير المديونيات</h2>
            <p className="text-sm text-gray-500 font-bold">عرض وتتبع أرصدة العملاء وسجلات الدفع</p>
          </div>
        </div>
        <div className="flex gap-2">
           <button className="bg-white border px-6 py-3 rounded-2xl font-black text-xs text-gray-600 hover:bg-gray-50 transition-all flex items-center gap-2">
             <i className="fa-solid fa-file-excel text-green-600"></i> تصدير البيانات
           </button>
        </div>
      </div>

      {/* Advanced Search and Filters */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 p-8 mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="relative group">
            <i className="fa-solid fa-magnifying-glass absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors"></i>
            <input 
              type="text" 
              placeholder="ابحث بالاسم أو برقم الموبايل..." 
              className="w-full pr-14 pl-6 py-4 rounded-2xl border-gray-100 border bg-gray-50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none text-sm transition-all font-bold text-gray-800 shadow-inner"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <span className="absolute right-4 -top-2 px-2 bg-white text-[10px] font-black text-blue-500 border border-blue-50 rounded-full">من تاريخ</span>
              <input type="date" className="w-full pr-4 pl-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white outline-none text-xs font-bold" value={dateRange.start} onChange={e => setDateRange(prev => ({...prev, start: e.target.value}))} />
            </div>
            <div className="flex-1 relative">
              <span className="absolute right-4 -top-2 px-2 bg-white text-[10px] font-black text-blue-500 border border-blue-50 rounded-full">إلى تاريخ</span>
              <input type="date" className="w-full pr-4 pl-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white outline-none text-xs font-bold" value={dateRange.end} onChange={e => setDateRange(prev => ({...prev, end: e.target.value}))} />
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 border-t pt-6">
          <span className="text-[11px] font-black text-gray-400 uppercase ml-3 flex items-center">اختصار الفترة:</span>
          <button onClick={() => setQuickRange('this-month')} className="px-5 py-2.5 bg-blue-50 text-blue-600 rounded-xl text-[11px] font-black hover:bg-blue-600 hover:text-white transition-all">هذا الشهر</button>
          <button onClick={() => setQuickRange('last-month')} className="px-5 py-2.5 bg-orange-50 text-orange-600 rounded-xl text-[11px] font-black hover:bg-orange-600 hover:text-white transition-all">الشهر الماضي</button>
          <button onClick={() => setQuickRange('this-year')} className="px-5 py-2.5 bg-purple-50 text-purple-600 rounded-xl text-[11px] font-black hover:bg-purple-600 hover:text-white transition-all">هذا العام</button>
          <button onClick={() => setQuickRange('all')} className="px-5 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-[11px] font-black hover:bg-gray-200 transition-all">كل الأوقات</button>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-right">
          <thead>
            <tr className="bg-gray-50 text-gray-400 text-[11px] font-black uppercase border-b">
              <th className="px-8 py-6">العميل والموبايل</th>
              <th className="px-6 py-6 text-center cursor-pointer hover:text-blue-600" onClick={() => handleSort('totalSpent')}>إجمالي المشتريات <i className="fa-solid fa-sort ml-1"></i></th>
              <th className="px-6 py-6 text-center cursor-pointer hover:text-green-600" onClick={() => handleSort('totalPaid')}>المحصل <i className="fa-solid fa-sort ml-1"></i></th>
              <th className="px-6 py-6 text-center cursor-pointer hover:text-red-600" onClick={() => handleSort('balance')}>المديونية الحالية <i className="fa-solid fa-sort ml-1"></i></th>
              <th className="px-8 py-6 text-left">الملف المالي</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {processedCustomers.map(c => (
              <tr key={c.id} className="hover:bg-blue-50/10 transition-colors group">
                <td className="px-8 py-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 text-blue-600 flex items-center justify-center font-black text-lg border border-blue-200 group-hover:scale-110 transition-transform">
                      {c.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-black text-gray-800 text-sm leading-none mb-1.5">{highlightText(c.name, search)}</p>
                      <p className="text-[10px] text-gray-400 font-bold">{highlightText(c.phone, search)}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-6 text-center font-black text-sm text-gray-700">{(c as any).displaySales.toLocaleString()} <span className="text-[10px] opacity-40">ج.م</span></td>
                <td className="px-6 py-6 text-center font-black text-sm text-green-600">{(c as any).totalPaid.toLocaleString()} <span className="text-[10px] opacity-40">ج.م</span></td>
                <td className="px-6 py-6 text-center">
                  <span className={`px-4 py-2 rounded-xl text-xs font-black ${c.balance > 0 ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-600 border border-green-100'}`}>
                    {c.balance.toLocaleString()} ج.م
                  </span>
                </td>
                <td className="px-8 py-6 text-left">
                  <button 
                    onClick={() => setViewingProfile(c)}
                    className="px-6 py-3 bg-blue-600 text-white rounded-2xl text-[11px] font-black shadow-lg shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all"
                  >
                    عرض الملف
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {processedCustomers.length === 0 && (
          <div className="py-24 text-center">
            <i className="fa-solid fa-user-slash text-6xl text-gray-100 mb-4 block"></i>
            <p className="text-gray-400 font-bold">لا يوجد نتائج تطابق بحثك...</p>
          </div>
        )}
      </div>

      {/* Customer Financial Profile Modal */}
      {viewingProfile && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm animate-in fade-in" onClick={() => setViewingProfile(null)}></div>
          <div className="relative bg-white rounded-[3rem] shadow-3xl max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col animate-in zoom-in duration-300">
            {/* Modal Header */}
            <div className="p-8 border-b bg-gray-50/50 flex justify-between items-center">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-3xl bg-blue-600 text-white flex items-center justify-center text-3xl font-black shadow-xl shadow-blue-100">
                  {viewingProfile.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-black text-gray-800">{viewingProfile.name}</h3>
                  <p className="text-sm text-gray-500 font-bold tracking-widest">{viewingProfile.phone}</p>
                </div>
              </div>
              <button onClick={() => setViewingProfile(null)} className="w-12 h-12 rounded-full bg-white border flex items-center justify-center text-gray-400 hover:text-red-500 hover:border-red-100 transition-all shadow-sm">
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
              <div className="grid grid-cols-3 gap-4 mb-10">
                <div className="bg-blue-50/50 p-5 rounded-3xl border border-blue-100/50 text-center">
                  <p className="text-[10px] font-black text-blue-400 uppercase mb-1">إجمالي المبيعات</p>
                  <p className="text-xl font-black text-blue-700">{viewingProfile.totalSpent.toLocaleString()}</p>
                </div>
                <div className="bg-green-50/50 p-5 rounded-3xl border border-green-100/50 text-center">
                  <p className="text-[10px] font-black text-green-400 uppercase mb-1">إجمالي التحصيل</p>
                  <p className="text-xl font-black text-green-700">{(INITIAL_MOCK_TRANSACTIONS[viewingProfile.id]?.filter(t => t.type === 'payment').reduce((s, t) => s + t.amount, 0) || 0).toLocaleString()}</p>
                </div>
                <div className="bg-red-50/50 p-5 rounded-3xl border border-red-100/50 text-center">
                  <p className="text-[10px] font-black text-red-400 uppercase mb-1">المديونية</p>
                  <p className="text-xl font-black text-red-700">{viewingProfile.balance.toLocaleString()}</p>
                </div>
              </div>

              <div className="mb-6 flex justify-between items-center">
                <h4 className="font-black text-gray-800 text-lg flex items-center gap-2">
                  <i className="fa-solid fa-history text-blue-600"></i> سجل المعاملات المالية
                </h4>
                <span className="text-[10px] font-black bg-gray-100 px-3 py-1 rounded-full text-gray-400">آخر 12 شهر</span>
              </div>

              <div className="space-y-4">
                {(INITIAL_MOCK_TRANSACTIONS[viewingProfile.id] || []).length > 0 ? (
                  INITIAL_MOCK_TRANSACTIONS[viewingProfile.id].sort((a,b) => b.date - a.date).map(tx => (
                    <div key={tx.id} className="p-5 rounded-3xl border border-gray-100 bg-white flex items-center justify-between group hover:border-blue-200 hover:shadow-lg hover:shadow-blue-500/5 transition-all">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg ${tx.type === 'sale' ? 'bg-blue-50 text-blue-600' : 'bg-green-50 text-green-600'}`}>
                          <i className={`fa-solid ${tx.type === 'sale' ? 'fa-file-invoice' : 'fa-money-bill-1'}`}></i>
                        </div>
                        <div>
                          <p className="text-xs font-black text-gray-800 group-hover:text-blue-700 transition-colors">{tx.note || (tx.type === 'sale' ? 'فاتورة بيع' : 'سند قبض')}</p>
                          <p className="text-[10px] text-gray-400 font-bold">{new Date(tx.date).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                        </div>
                      </div>
                      <div className={`text-right font-black ${tx.type === 'sale' ? 'text-gray-700' : 'text-green-600'}`}>
                        <p className="text-sm">{tx.type === 'payment' ? '+' : ''}{tx.amount.toLocaleString()} ج.م</p>
                        {tx.items && <p className="text-[9px] text-gray-400 font-bold">{tx.items.length} أصناف</p>}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-12 text-center text-gray-300 font-bold italic">لا يوجد تاريخ مالي مسجل لهذا العميل بعد...</div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-8 border-t bg-gray-50/50 flex justify-end gap-3">
              <button className="px-8 py-3 bg-white border text-gray-600 rounded-2xl text-[11px] font-black hover:bg-gray-100 transition-all active:scale-95 shadow-sm">طباعة كشف حساب</button>
              <button onClick={() => setViewingProfile(null)} className="px-12 py-3 bg-blue-600 text-white rounded-2xl text-[11px] font-black shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95">إغلاق</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerReport;
