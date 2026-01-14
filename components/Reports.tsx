
import React, { useState } from 'react';
import CustomerReport from './CustomerReport';

const Reports: React.FC = () => {
  const [activeReport, setActiveReport] = useState<string | null>(null);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [supportForm, setSupportForm] = useState({ subject: '', message: '', type: 'complaint' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const reportCards = [
    { id: 'sales', title: 'تقرير المبيعات', desc: 'تفاصيل عمليات البيع، الضرائب، والخصومات', icon: 'fa-file-invoice-dollar', color: 'bg-blue-50 text-blue-600' },
    { id: 'profit', title: 'تقرير الأرباح والخسائر', desc: 'تحليل تكاليف المنتجات مقابل أسعار البيع', icon: 'fa-chart-pie', color: 'bg-green-50 text-green-600' },
    { id: 'inventory', title: 'جرد المخزون', desc: 'متابعة النواقص وتقدير قيمة المخزون الحالية', icon: 'fa-warehouse', color: 'bg-purple-50 text-purple-600' },
    { id: 'customers', title: 'تقرير العملاء', desc: 'تتبع ديون العملاء ونقاط الولاء', icon: 'fa-users', color: 'bg-orange-50 text-orange-600' },
    { id: 'tracking', title: 'تتبع المندوبين', desc: 'خريطة مبيعات المندوبين والمواقع الجغرافية', icon: 'fa-location-dot', color: 'bg-red-50 text-red-600' },
    { id: 'audit', title: 'سجل المراجعة', desc: 'سجل كامل لحركات المخزون والتعديلات اليدوية', icon: 'fa-list-check', color: 'bg-gray-50 text-gray-600' },
  ];

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // محاكاة إرسال البريد
    setTimeout(() => {
      alert(`تم إرسال رسالتك بنجاح إلى info@wai-soft.com\nرقم التذكرة: #${Math.floor(Math.random() * 9000) + 1000}`);
      setIsSubmitting(false);
      setShowSupportModal(false);
      setSupportForm({ subject: '', message: '', type: 'complaint' });
    }, 1500);
  };

  // شاشة عرض التقرير البسيطة (Placeholder عالي الجودة)
  const ReportDetailView = ({ title, icon, color }: { title: string, icon: string, color: string }) => (
    <div className="p-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button onClick={() => setActiveReport(null)} className="w-10 h-10 rounded-full bg-white border flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors shadow-sm">
            <i className="fa-solid fa-arrow-right"></i>
          </button>
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${color}`}>
              <i className={`fa-solid ${icon}`}></i>
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-800">{title}</h2>
              <p className="text-sm text-gray-500 font-bold">عرض البيانات المسجلة للفترة الحالية</p>
            </div>
          </div>
        </div>
        <button className="bg-blue-600 text-white px-6 py-2 rounded-xl font-black text-xs shadow-lg shadow-blue-100 flex items-center gap-2">
          <i className="fa-solid fa-download"></i> تحميل PDF
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-gray-100 p-20 flex flex-col items-center justify-center text-center shadow-sm">
        <div className="w-32 h-32 bg-gray-50 rounded-full flex items-center justify-center text-5xl text-gray-200 mb-6">
          <i className="fa-solid fa-chart-line"></i>
        </div>
        <h3 className="text-xl font-black text-gray-700 mb-2">جاري استخراج البيانات...</h3>
        <p className="text-gray-400 font-bold max-w-sm">هذا الجزء يتطلب ربطاً فعلياً بقاعدة البيانات. في النسخة التجريبية، تظهر شاشات "تقرير العملاء" فقط كمثال مكتمل.</p>
      </div>
    </div>
  );

  if (activeReport === 'customers') return <CustomerReport onBack={() => setActiveReport(null)} />;
  
  if (activeReport) {
    const r = reportCards.find(c => c.id === activeReport);
    return r ? <ReportDetailView title={r.title} icon={r.icon} color={r.color} /> : null;
  }

  return (
    <div className="p-6 text-right animate-in fade-in duration-500">
      <div className="mb-10">
        <h2 className="text-2xl font-bold text-gray-800">التقارير والتحليلات</h2>
        <p className="text-gray-500 font-bold italic">راقب أداء نشاطك التجاري بكل دقة من خلال إحصائيات لحظية</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reportCards.map((report) => (
          <button 
            key={report.id} 
            onClick={() => setActiveReport(report.id)}
            className="bg-white p-7 rounded-[2rem] shadow-sm border border-gray-50 hover:shadow-2xl hover:border-blue-100 transition-all text-right group flex gap-5 active:scale-95"
          >
            <div className={`w-16 h-16 rounded-2xl flex flex-shrink-0 items-center justify-center text-2xl shadow-inner ${report.color} group-hover:rotate-6 transition-transform`}>
              <i className={`fa-solid ${report.icon}`}></i>
            </div>
            <div className="flex flex-col justify-center">
              <h3 className="font-black text-gray-800 mb-1 group-hover:text-blue-600 transition-colors">{report.title}</h3>
              <p className="text-[11px] text-gray-400 font-bold leading-relaxed">{report.desc}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Support Section */}
      <div className="mt-12 bg-gradient-to-br from-blue-900 to-blue-800 rounded-[3rem] p-12 text-white relative overflow-hidden shadow-2xl shadow-blue-200 border-4 border-white/10">
        <div className="relative z-10 max-w-xl">
          <div className="inline-block px-4 py-1 bg-white/10 rounded-full text-[10px] font-black uppercase mb-4 tracking-widest border border-white/20">WAI-SOFT Support</div>
          <h3 className="text-4xl font-black mb-4 leading-tight">هل تواجه مشكلة أو تحتاج ميزة مخصصة؟</h3>
          <p className="text-blue-100 mb-8 font-bold leading-relaxed opacity-80">فريق الدعم الفني لـ WAI-Soft متواجد دائماً لمساعدتك في تخصيص التقارير أو حل المشكلات التقنية.</p>
          <button 
            onClick={() => setShowSupportModal(true)}
            className="bg-white text-blue-900 px-10 py-4 rounded-2xl font-black hover:bg-blue-50 transition-all shadow-xl active:scale-95 flex items-center gap-3"
          >
            <i className="fa-solid fa-headset text-xl"></i>
            تواصل مع الدعم الفني
          </button>
        </div>
        <i className="fa-solid fa-rocket absolute -bottom-10 -left-10 text-[250px] text-white/5 -rotate-12 pointer-events-none"></i>
      </div>

      {/* Support Modal (Contact Form) */}
      {showSupportModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-blue-900/20 backdrop-blur-md animate-in fade-in" onClick={() => setShowSupportModal(false)}></div>
          <div className="relative bg-white rounded-[2.5rem] shadow-3xl max-w-md w-full p-10 animate-in zoom-in duration-300 border border-blue-50">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-blue-100">
                <i className="fa-solid fa-envelope-open-text"></i>
              </div>
              <div>
                <h3 className="text-xl font-black text-gray-800">إرسال طلب دعم</h3>
                <p className="text-[10px] text-gray-500 font-bold">info@wai-soft.com</p>
              </div>
            </div>

            <form onSubmit={handleSupportSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 mr-2 uppercase">نوع الطلب</label>
                <select 
                  className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 outline-none font-bold text-gray-800 transition-all"
                  value={supportForm.type}
                  onChange={e => setSupportForm({...supportForm, type: e.target.value})}
                >
                  <option value="complaint">تقديم شكوى</option>
                  <option value="feature">طلب ميزة جديدة</option>
                  <option value="report">تخصيص تقرير</option>
                  <option value="bug">إبلاغ عن خطأ</option>
                </select>
              </div>

              <div className="space-y-2 group">
                <label className="text-[10px] font-black text-gray-400 mr-2 uppercase group-focus-within:text-blue-600 transition-colors">موضوع الرسالة</label>
                <input 
                  required
                  type="text" 
                  className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 outline-none font-bold text-gray-800 transition-all" 
                  placeholder="عنوان مختصر للمشكلة"
                  value={supportForm.subject}
                  onChange={e => setSupportForm({...supportForm, subject: e.target.value})}
                />
              </div>

              <div className="space-y-2 group">
                <label className="text-[10px] font-black text-gray-400 mr-2 uppercase group-focus-within:text-blue-600 transition-colors">تفاصيل الطلب</label>
                <textarea 
                  required
                  rows={4}
                  className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 outline-none font-bold text-gray-800 transition-all resize-none" 
                  placeholder="يرجى كتابة التفاصيل هنا..."
                  value={supportForm.message}
                  onChange={e => setSupportForm({...supportForm, message: e.target.value})}
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowSupportModal(false)}
                  className="flex-1 py-4 bg-gray-50 text-gray-500 rounded-2xl font-black hover:bg-gray-100 transition-all"
                >
                  إلغاء
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <><i className="fa-solid fa-spinner animate-spin"></i> جاري الإرسال...</>
                  ) : (
                    'إرسال الطلب الآن'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
