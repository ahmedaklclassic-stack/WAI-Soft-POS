
import React, { useState, useRef } from 'react';

interface BusinessSettings {
  businessName: string;
  currency: string;
  phone: string;
  taxEnabled: boolean;
  taxRate: number;
  taxInclusive: boolean;
  logo: string | null;
  cloudLinked: boolean;
  cloudEmail: string | null;
  backupFrequency: 'daily' | 'weekly' | 'manual';
  lastBackup: string | null;
  priceAlertEnabled: boolean;
}

const DEFAULT_SETTINGS: BusinessSettings = {
  businessName: 'نشاطي التجاري',
  currency: 'جنيه مصري (EGP)',
  phone: '010xxxxxxx',
  taxEnabled: true,
  taxRate: 14,
  taxInclusive: true,
  logo: null,
  cloudLinked: false,
  cloudEmail: null,
  backupFrequency: 'daily',
  lastBackup: '2026-05-15 10:30 ص',
  priceAlertEnabled: true
};

const Settings: React.FC = () => {
  const [settings, setSettings] = useState<BusinessSettings>(DEFAULT_SETTINGS);
  const [isSaving, setIsSaving] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSettings(prev => ({ ...prev, logo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGoogleLink = () => {
    // محاكاة عملية الربط مع Google
    setIsSaving(true);
    setTimeout(() => {
      setSettings(prev => ({ 
        ...prev, 
        cloudLinked: !prev.cloudLinked,
        cloudEmail: prev.cloudLinked ? null : 'admin@gmail.com'
      }));
      setIsSaving(false);
    }, 1000);
  };

  const handleManualBackup = () => {
    setIsBackingUp(true);
    setTimeout(() => {
      setIsBackingUp(false);
      setSettings(prev => ({ ...prev, lastBackup: new Date().toLocaleString('ar-EG') }));
      alert('تم رفع النسخة الاحتياطية بنجاح على Google Drive');
    }, 2000);
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }, 1200);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto relative animate-in fade-in duration-500 text-right" dir="rtl">
      {showToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] bg-green-600 text-white px-8 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-top-4 font-bold border-2 border-white/20">
          <i className="fa-solid fa-circle-check text-xl"></i>
          تم حفظ كافة التغييرات بنجاح
        </div>
      )}

      <div className="flex justify-between items-center mb-10">
        <div>
          <h2 className="text-3xl font-black text-gray-800 flex items-center gap-4">
            <i className="fa-solid fa-gear text-blue-600"></i>
            إعدادات النظام
          </h2>
          <p className="text-gray-500 font-bold mt-1">تخصيص الهوية، الضرائب، والمزامنة السحابية</p>
        </div>
      </div>
      
      <div className="space-y-8">
        {/* Branding */}
        <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-gray-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-bl-[5rem] -z-0"></div>
          <h3 className="font-black text-gray-800 mb-8 flex items-center gap-3 relative z-10">
            <i className="fa-solid fa-id-card text-blue-600"></i>
            هوية النشاط التجاري
          </h3>
          
          <div className="flex flex-col md:flex-row gap-10 relative z-10">
            <div className="flex-shrink-0 flex flex-col items-center">
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`w-40 h-40 border-4 border-dashed rounded-[2.5rem] flex flex-col items-center justify-center text-gray-400 mb-4 cursor-pointer transition-all overflow-hidden relative group ${settings.logo ? 'border-blue-200' : 'border-gray-100 hover:bg-gray-50 hover:border-blue-300'}`}
              >
                {settings.logo ? (
                  <img src={settings.logo} className="w-full h-full object-contain p-4" alt="Logo" />
                ) : (
                  <div className="text-center">
                    <i className="fa-solid fa-image text-4xl mb-3 text-blue-200"></i>
                    <span className="text-[10px] font-black uppercase tracking-widest block">رفع الشعار</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-blue-600/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <i className="fa-solid fa-camera text-blue-600 text-2xl"></i>
                </div>
              </div>
            </div>
            
            <div className="flex-1 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="group">
                  <label className="block text-[11px] font-black text-gray-400 mb-2 uppercase mr-1 group-focus-within:text-blue-600 transition-colors">اسم المتجر / النشاط</label>
                  <input 
                    type="text" 
                    className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 transition-all font-black text-gray-800"
                    value={settings.businessName}
                    onChange={e => setSettings({...settings, businessName: e.target.value})}
                  />
                </div>
                <div className="group">
                  <label className="block text-[11px] font-black text-gray-400 mb-2 uppercase mr-1">العملة الرسمية</label>
                  <select 
                    className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:bg-white focus:border-blue-500 transition-all font-black text-gray-800 cursor-pointer"
                    value={settings.currency}
                    onChange={e => setSettings({...settings, currency: e.target.value})}
                  >
                    <option>جنيه مصري (EGP)</option>
                    <option>ريال سعودي (SAR)</option>
                    <option>درهم إماراتي (AED)</option>
                    <option>دولار أمريكي (USD)</option>
                  </select>
                </div>
              </div>
              <div className="group">
                <label className="block text-[11px] font-black text-gray-400 mb-2 uppercase mr-1 group-focus-within:text-blue-600 transition-colors">رقم هاتف الفاتورة</label>
                <input 
                  type="tel" 
                  className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:bg-white focus:border-blue-500 transition-all font-black text-gray-800 text-left" 
                  value={settings.phone}
                  onChange={e => setSettings({...settings, phone: e.target.value})}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Cloud Backup Section */}
        <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden relative">
          <div className="absolute top-0 left-0 p-4 opacity-5">
            <i className="fa-brands fa-google-drive text-9xl"></i>
          </div>
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10 border-b border-gray-50 pb-8 relative z-10">
            <div>
              <h3 className="font-black text-gray-800 text-lg flex items-center gap-3">
                <i className="fa-brands fa-google-drive text-green-600"></i>
                النسخ الاحتياطي (Google Drive)
              </h3>
              <p className="text-sm text-gray-500 font-bold mt-1">تأمين بياناتك ضد الفقدان عبر المزامنة السحابية الدورية</p>
            </div>
            {!settings.cloudLinked ? (
              <button 
                onClick={handleGoogleLink}
                className="bg-white border-2 border-gray-100 px-8 py-3 rounded-2xl font-black text-xs text-gray-700 hover:bg-gray-50 hover:border-blue-200 transition-all flex items-center gap-3 shadow-sm active:scale-95"
              >
                <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" className="w-5 h-5" alt="Google" />
                ربط حساب جوجل
              </button>
            ) : (
              <div className="flex items-center gap-4 bg-green-50 px-6 py-3 rounded-2xl border border-green-100 animate-in slide-in-from-left">
                <div className="text-right">
                  <p className="text-[10px] text-green-600 font-black uppercase">متصل بـ Google Drive</p>
                  <p className="text-xs font-black text-gray-800">{settings.cloudEmail}</p>
                </div>
                <button onClick={handleGoogleLink} className="text-red-500 hover:text-red-700 transition-colors p-2" title="إلغاء الربط">
                  <i className="fa-solid fa-link-slash"></i>
                </button>
              </div>
            )}
          </div>

          <div className={`space-y-8 transition-all duration-500 ${!settings.cloudLinked ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-4">
                <label className="block text-sm font-black text-gray-700">دورية النسخ الاحتياطي التلقائي</label>
                <div className="grid grid-cols-3 gap-3">
                  {(['daily', 'weekly', 'manual'] as const).map((freq) => (
                    <button 
                      key={freq}
                      onClick={() => setSettings({...settings, backupFrequency: freq})}
                      className={`py-3 rounded-xl text-[10px] font-black transition-all border ${settings.backupFrequency === freq ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-100' : 'bg-white text-gray-400 border-gray-100 hover:bg-gray-50'}`}
                    >
                      {freq === 'daily' ? 'يومياً' : freq === 'weekly' ? 'أسبوعياً' : 'يدوي فقط'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 p-6 rounded-3xl flex items-center justify-between border border-gray-100">
                <div>
                  <p className="text-[10px] text-gray-400 font-black mb-1 uppercase tracking-widest">تاريخ آخر مزامنة ناجحة</p>
                  <p className="text-sm font-black text-gray-800">{settings.lastBackup || 'لم يتم النسخ بعد'}</p>
                </div>
                <button 
                  onClick={handleManualBackup}
                  disabled={isBackingUp}
                  className={`px-6 py-3 rounded-xl font-black text-[10px] transition-all flex items-center gap-2 ${isBackingUp ? 'bg-gray-200 text-gray-400 cursor-wait' : 'bg-green-600 text-white hover:bg-green-700 shadow-lg shadow-green-100 active:scale-95'}`}
                >
                  {isBackingUp ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-cloud-arrow-up"></i>}
                  نسخ الآن
                </button>
              </div>
            </div>

            <div className="p-5 bg-blue-50/50 rounded-2xl border border-blue-100 flex gap-4">
              <i className="fa-solid fa-circle-info text-blue-600 mt-1"></i>
              <p className="text-[11px] text-blue-800 font-bold leading-relaxed">
                عند تفعيل النسخ التلقائي، سيقوم النظام بضغط كافة بيانات المخزون والمبيعات والعملاء ورفعها في ملف مشفر على حسابك في جوجل درايف. يمكنك استعادة هذه البيانات في أي وقت ومن أي جهاز.
              </p>
            </div>
          </div>
        </div>

        {/* Security & Alerts */}
        <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-gray-100">
          <h3 className="font-black text-gray-800 mb-8 flex items-center gap-3">
            <i className="fa-solid fa-shield-halved text-blue-600"></i>
            الأمان والرقابة
          </h3>
          <div className="space-y-6">
            <div 
              onClick={() => setSettings({...settings, priceAlertEnabled: !settings.priceAlertEnabled})}
              className={`flex items-center justify-between p-6 rounded-[2rem] cursor-pointer transition-all border-2 ${settings.priceAlertEnabled ? 'bg-amber-50 border-amber-200' : 'bg-gray-50 border-transparent grayscale opacity-60'}`}
            >
              <div className="flex items-center gap-5">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg shadow-sm ${settings.priceAlertEnabled ? 'bg-amber-100 text-amber-600' : 'bg-gray-200 text-gray-400'}`}>
                  <i className="fa-solid fa-bell"></i>
                </div>
                <div>
                  <h4 className="font-black text-gray-800">تنبيهات تعديل الأسعار</h4>
                  <p className="text-[11px] text-gray-500 font-bold">إشعار فوري عند قيام أي موظف بتغيير سعر بيع صنف</p>
                </div>
              </div>
              <div className={`relative inline-block w-14 h-7 rounded-full transition-colors ${settings.priceAlertEnabled ? 'bg-amber-600' : 'bg-gray-300'}`}>
                <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all ${settings.priceAlertEnabled ? 'right-8' : 'right-1'}`}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Tax Section */}
        <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-gray-100">
          <h3 className="font-black text-gray-800 mb-8 flex items-center gap-3">
            <i className="fa-solid fa-receipt text-blue-600"></i>
            النظام الضريبي (VAT)
          </h3>
          <div 
            onClick={() => setSettings({...settings, taxEnabled: !settings.taxEnabled})}
            className={`flex items-center justify-between p-6 rounded-[2rem] cursor-pointer transition-all border-2 mb-8 ${settings.taxEnabled ? 'bg-blue-50 border-blue-200 shadow-sm' : 'bg-gray-50 border-transparent opacity-60'}`}
          >
            <div className="flex items-center gap-5">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg ${settings.taxEnabled ? 'bg-blue-100 text-blue-600' : 'bg-gray-200 text-gray-400'}`}>
                <i className="fa-solid fa-percent"></i>
              </div>
              <div>
                <h4 className="font-black text-blue-900">تفعيل ضريبة القيمة المضافة</h4>
                <p className="text-[11px] text-blue-600/70 font-bold italic">سيتم حساب الضريبة تلقائياً في كل فاتورة</p>
              </div>
            </div>
            <div className={`relative inline-block w-14 h-7 rounded-full transition-colors ${settings.taxEnabled ? 'bg-blue-600' : 'bg-gray-300'}`}>
              <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all ${settings.taxEnabled ? 'right-8' : 'right-1'}`}></div>
            </div>
          </div>
          
          <div className={`grid grid-cols-2 gap-8 transition-opacity duration-500 ${settings.taxEnabled ? 'opacity-100' : 'opacity-20 pointer-events-none'}`}>
            <div className="group">
              <label className="block text-[11px] font-black text-gray-400 mb-2 uppercase mr-1">نسبة الضريبة (%)</label>
              <input 
                type="number" 
                className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-black text-gray-800 text-left outline-none focus:bg-white focus:border-blue-500 transition-all"
                value={settings.taxRate}
                onChange={e => setSettings({...settings, taxRate: Number(e.target.value)})}
              />
            </div>
            <div className="flex items-end pb-4">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input 
                  type="checkbox" 
                  className="w-6 h-6 rounded-lg border-2 border-gray-200 text-blue-600 focus:ring-blue-500 cursor-pointer" 
                  checked={settings.taxInclusive}
                  onChange={e => setSettings({...settings, taxInclusive: e.target.checked})}
                />
                <span className="text-sm font-black text-gray-700 group-hover:text-blue-600 transition-colors">الأسعار تشمل الضريبة</span>
              </label>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-6 pt-10 border-t border-gray-100 mt-10">
          <button 
            onClick={() => setSettings(DEFAULT_SETTINGS)}
            className="px-12 py-4 bg-white border-2 border-gray-100 text-gray-500 rounded-2xl font-black hover:bg-gray-50 transition-all active:scale-95 text-sm"
          >
            إعادة الضبط
          </button>
          <button 
            onClick={handleSave} 
            disabled={isSaving} 
            className={`px-20 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-2xl shadow-blue-200 transition-all active:scale-95 flex items-center gap-3 text-sm ${isSaving ? 'opacity-50 cursor-wait' : 'hover:bg-blue-700'}`}
          >
            {isSaving ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-floppy-disk"></i>}
            {isSaving ? 'جاري الحفظ...' : 'حفظ كافة الإعدادات'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
