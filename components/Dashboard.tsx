
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const MOCK_DATA = [
  { name: 'السبت', sales: 4000, profit: 2400 },
  { name: 'الأحد', sales: 3000, profit: 1398 },
  { name: 'الاثنين', sales: 2000, profit: 9800 },
  { name: 'الثلاثاء', sales: 2780, profit: 3908 },
  { name: 'الأربعاء', sales: 1890, profit: 4800 },
  { name: 'الخميس', sales: 2390, profit: 3800 },
  { name: 'الجمعة', sales: 3490, profit: 4300 },
];

const StatCard = ({ title, value, icon, color }: { title: string, value: string, icon: string, color: string }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
    <div>
      <p className="text-gray-500 text-sm mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
    </div>
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${color}`}>
      <i className={`fa-solid ${icon}`}></i>
    </div>
  </div>
);

const Dashboard: React.FC = () => {
  const today = new Date().toLocaleDateString('ar-EG', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">لوحة التحكم العامة</h2>
        <div className="flex gap-2">
          <span className="bg-blue-100 text-blue-600 px-4 py-2 rounded-lg text-sm font-bold">اليوم: {today}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="إجمالي المبيعات" value="45,280 ج.م" icon="fa-chart-simple" color="bg-blue-50 text-blue-600" />
        <StatCard title="عدد العمليات" value="124 عملية" icon="fa-receipt" color="bg-orange-50 text-orange-600" />
        <StatCard title="صافي الأرباح" value="8,400 ج.م" icon="fa-money-bill-trend-up" color="bg-green-50 text-green-600" />
        <StatCard title="المنتجات النشطة" value="542 منتج" icon="fa-box-open" color="bg-purple-50 text-purple-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-6">إحصائيات المبيعات الأسبوعية</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOCK_DATA}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                <Tooltip cursor={{ fill: '#f3f4f6' }} />
                <Bar dataKey="sales" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-6">توقعات النمو</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_DATA}>
                <defs>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                <YAxis hide />
                <Tooltip />
                <Area type="monotone" dataKey="profit" stroke="#10b981" fillOpacity={1} fill="url(#colorProfit)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b flex justify-between items-center">
          <h3 className="font-bold text-gray-800">أحدث الحركات</h3>
          <button className="text-blue-600 text-sm font-bold">عرض الكل</button>
        </div>
        <table className="w-full text-right">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm uppercase">
              <th className="px-6 py-4 font-medium">رقم العملية</th>
              <th className="px-6 py-4 font-medium">العميل</th>
              <th className="px-6 py-4 font-medium">التاريخ</th>
              <th className="px-6 py-4 font-medium">الإجمالي</th>
              <th className="px-6 py-4 font-medium">الحالة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {[1, 2, 3, 4, 5].map((i) => (
              <tr key={i} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">#SALE-00{i}</td>
                <td className="px-6 py-4 text-sm text-gray-600">عميل نقدي</td>
                <td className="px-6 py-4 text-sm text-gray-500">11:30 ص</td>
                <td className="px-6 py-4 text-sm font-bold text-gray-900">1,250.00 ج.م</td>
                <td className="px-6 py-4">
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">مكتمل</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;
