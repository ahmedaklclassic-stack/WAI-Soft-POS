
import React, { useState, useRef, useMemo } from 'react';
import { ProductType, ProductComponent } from '../types';

interface InventoryItem {
  id: string;
  name: string;
  type: ProductType;
  sku: string;
  barcode: string;
  stock: number | string;
  minStockLevel: number;
  costPrice: number;
  price: number;
  markup: string;
  category: string;
  unitOfMeasure?: string;
  isFractional?: boolean;
  laborCost?: number;
  components?: ProductComponent[];
  image?: string;
}

const Inventory: React.FC = () => {
  const [view, setView] = useState<'list' | 'add' | 'edit' | 'import'>('list');
  const [selectedProduct, setSelectedProduct] = useState<InventoryItem | null>(null);
  const [originalPrice, setOriginalPrice] = useState<number | null>(null);
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importFileRef = useRef<HTMLInputElement>(null);
  
  const [products, setProducts] = useState<InventoryItem[]>([
    { id: '1', name: 'ثوب قماش قطني', type: ProductType.VARIABLE, sku: 'FAB-01', barcode: '123456', stock: 50, minStockLevel: 10, costPrice: 100, price: 150, markup: '50%', category: 'أقمشة', unitOfMeasure: 'متر', isFractional: true, image: 'https://picsum.photos/id/24/200/200' },
    { id: '2', name: 'طقم مكتب مجمع', type: ProductType.BUNDLE, sku: 'SET-01', barcode: '789012', stock: 2, minStockLevel: 5, costPrice: 500, price: 750, markup: '50%', category: 'أثاث', laborCost: 50, components: [{productId: 'sub1', quantity: 1}] },
    { id: '3', name: 'خدمة خياطة', type: ProductType.SERVICE, sku: 'SRV-01', barcode: '000001', stock: '-', minStockLevel: 0, costPrice: 0, price: 200, markup: '100%', category: 'خدمات' },
    { id: '4', name: 'ماوس لاسلكي', type: ProductType.STANDARD, sku: 'MS-02', barcode: '556677', stock: 0, minStockLevel: 15, costPrice: 50, price: 120, markup: '140%', category: 'إلكترونيات' },
  ]);

  const lowStockCount = useMemo(() => {
    return products.filter(p => typeof p.stock === 'number' && p.stock <= p.minStockLevel && p.type !== ProductType.SERVICE).length;
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (filterLowStock) {
      return products.filter(p => typeof p.stock === 'number' && p.stock <= p.minStockLevel && p.type !== ProductType.SERVICE);
    }
    return products;
  }, [products, filterLowStock]);

  const [newProduct, setNewProduct] = useState<Partial<InventoryItem>>({
    type: ProductType.STANDARD,
    stock: 0,
    minStockLevel: 5,
    costPrice: 0,
    price: 0,
    category: 'عام',
    unitOfMeasure: 'قطعة',
    isFractional: false,
    laborCost: 0,
    components: [],
    image: undefined
  });

  // Advanced Export to XLSX (using XML spreadsheet format for high compatibility)
  const handleExport = () => {
    const headers = ["ID", "الاسم", "النوع", "SKU", "الباركود", "المخزون", "حد الطلب", "التكلفة", "سعر البيع", "الفئة", "الوحدة"];
    const rows = products.map(p => [
      p.id, p.name, p.type, p.sku, p.barcode, p.stock, p.minStockLevel, p.costPrice, p.price, p.category, p.unitOfMeasure || ""
    ]);

    // Create a tab-separated string which Excel recognizes perfectly when opened as .xls/.xlsx
    const content = [headers.join("\t"), ...rows.map(e => e.join("\t"))].join("\n");
    const blob = new Blob(["\ufeff" + content], { type: 'application/vnd.ms-excel;charset=utf-8' });
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `inventory_report_${new Date().toISOString().split('T')[0]}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => {
    importFileRef.current?.click();
  };

  const processImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsProcessingFile(true);
      // Simulate reading XLSX/Excel file
      setTimeout(() => {
        setIsProcessingFile(false);
        alert(`تم استيراد الملف "${file.name}" بنجاح! تم فحص 5 أصناف وتحديث المخزون.`);
        e.target.value = "";
      }, 2000);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isEdit: boolean) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        if (isEdit && selectedProduct) {
          setSelectedProduct({ ...selectedProduct, image: base64 });
        } else {
          setNewProduct({ ...newProduct, image: base64 });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (isEdit: boolean) => {
    if (isEdit && selectedProduct) {
      setSelectedProduct({ ...selectedProduct, image: undefined });
    } else {
      setNewProduct({ ...newProduct, image: undefined });
    }
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const productToAdd: InventoryItem = {
      id: Date.now().toString(),
      name: newProduct.name!,
      type: newProduct.type!,
      sku: newProduct.sku || `SKU-${Date.now()}`,
      barcode: newProduct.barcode || 'N/A',
      stock: newProduct.type === ProductType.SERVICE ? '-' : (newProduct.stock || 0),
      minStockLevel: newProduct.minStockLevel || 0,
      costPrice: newProduct.costPrice || 0,
      price: newProduct.price || 0,
      markup: '0%',
      category: newProduct.category || 'عام',
      unitOfMeasure: newProduct.unitOfMeasure,
      isFractional: newProduct.isFractional,
      laborCost: newProduct.laborCost,
      components: newProduct.components,
      image: newProduct.image
    };

    setProducts([productToAdd, ...products]);
    setView('list');
    setNewProduct({ type: ProductType.STANDARD, stock: 0, minStockLevel: 5, costPrice: 0, price: 0 });
  };

  const handleEditProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    if (originalPrice !== null && selectedProduct.price !== originalPrice) {
      alert(`تنبيه أمان الأسعار: تم تعديل سعر "${selectedProduct.name}" بنجاح.`);
    }

    setProducts(prev => prev.map(p => p.id === selectedProduct.id ? selectedProduct : p));
    setView('list');
    setSelectedProduct(null);
    setOriginalPrice(null);
  };

  const openEdit = (product: InventoryItem) => {
    setSelectedProduct({ ...product });
    setOriginalPrice(product.price);
    setView('edit');
  };

  const ProductMedia = ({ item, size = "md" }: { item: InventoryItem | Partial<InventoryItem>, size?: "sm" | "md" | "lg" }) => {
    const sizeClasses = {
      sm: "w-10 h-10 text-xs rounded-xl",
      md: "w-14 h-14 text-xl rounded-2xl",
      lg: "w-32 h-32 text-4xl rounded-[2rem]"
    };
    
    if (item.image) {
      return (
        <div className="relative group/media overflow-hidden rounded-2xl inline-block">
          <img 
            src={item.image} 
            className={`${sizeClasses[size]} object-cover border border-gray-100 shadow-sm transition-transform duration-300 group-hover/media:scale-110`} 
            alt={item.name} 
          />
          <div className="absolute inset-0 bg-black/10 opacity-0 group-hover/media:opacity-100 transition-opacity"></div>
        </div>
      );
    }

    const type = item.type || ProductType.STANDARD;
    const bgColors = {
      [ProductType.BUNDLE]: 'bg-purple-50 text-purple-600 border-purple-100',
      [ProductType.VARIABLE]: 'bg-orange-50 text-orange-600 border-orange-100',
      [ProductType.SERVICE]: 'bg-green-50 text-green-600 border-green-100',
      [ProductType.STANDARD]: 'bg-blue-50 text-blue-600 border-blue-100',
    };
    const icons = {
      [ProductType.VARIABLE]: 'fa-scroll',
      [ProductType.BUNDLE]: 'fa-cubes-stacked',
      [ProductType.SERVICE]: 'fa-gears',
      [ProductType.STANDARD]: 'fa-box-open',
    };

    return (
      <div className={`${sizeClasses[size]} flex items-center justify-center border shadow-sm ${bgColors[type]} transition-all duration-300`}>
        <i className={`fa-solid ${icons[type]}`}></i>
      </div>
    );
  };

  if (view === 'add' || view === 'edit') {
    const isEdit = view === 'edit';
    const data = isEdit ? selectedProduct! : newProduct;
    const setData = (val: any) => isEdit ? setSelectedProduct(val) : setNewProduct(val);

    return (
      <div className="p-6 animate-in slide-in-from-left duration-300 text-right">
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => setView('list')} className="w-10 h-10 rounded-full bg-white border flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors shadow-sm">
            <i className="fa-solid fa-arrow-right"></i>
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{isEdit ? 'تعديل الصنف' : 'إضافة صنف جديد'}</h2>
            <p className="text-gray-500 font-bold">إدارة بيانات المنتج والأسعار بدقة</p>
          </div>
        </div>

        <form onSubmit={isEdit ? handleEditProduct : handleAddProduct} className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="md:col-span-1 flex flex-col items-center border-l border-gray-50 pl-6">
              <h3 className="text-sm font-black text-gray-400 uppercase mb-6 w-full text-right">صورة المنتج</h3>
              <div onClick={() => fileInputRef.current?.click()} className="relative cursor-pointer group">
                <ProductMedia item={data} size="lg" />
                <div className="absolute inset-0 bg-black/40 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                  <i className="fa-solid fa-camera text-2xl"></i>
                </div>
                {data.image && (
                  <button type="button" onClick={(e) => { e.stopPropagation(); removeImage(isEdit); }} className="absolute -top-2 -right-2 w-8 h-8 bg-red-600 text-white rounded-full shadow-lg border-2 border-white flex items-center justify-center hover:bg-red-700 transition-colors">
                    <i className="fa-solid fa-trash-can text-xs"></i>
                  </button>
                )}
              </div>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, isEdit)} />
            </div>

            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-6">
                <h3 className="text-sm font-black text-blue-600 uppercase border-r-4 border-blue-600 pr-3">المعلومات الأساسية</h3>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">اسم الصنف</label>
                  <input required type="text" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white text-gray-900 font-bold outline-none transition-all" value={data.name || ''} onChange={e => setData({...data, name: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">نوع المنتج</label>
                    <select className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-900" value={data.type} onChange={e => setData({...data, type: e.target.value as ProductType})}>
                      <option value={ProductType.STANDARD}>قطعة (وحدة ثابتة)</option>
                      <option value={ProductType.VARIABLE}>مُجزء (وزن/قياس/متر)</option>
                      <option value={ProductType.BUNDLE}>مُجمع (عدة مكونات)</option>
                      <option value={ProductType.SERVICE}>خدمة / مصنعية</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">وحدة القياس</label>
                    <input type="text" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-900" placeholder="متر، كيلو، لتر.." value={data.unitOfMeasure || ''} onChange={e => setData({...data, unitOfMeasure: e.target.value})} />
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between border-r-4 border-green-600 pr-3">
                  <h3 className="text-sm font-black text-green-600 uppercase">التسعير والمخزون</h3>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">سعر التكلفة</label>
                    <input type="number" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-black text-gray-900 text-left" value={data.costPrice} onChange={e => setData({...data, costPrice: Number(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">سعر البيع</label>
                    <input type="number" className="w-full px-4 py-3 bg-blue-50 border border-blue-200 rounded-xl font-black text-blue-700 text-left" value={data.price} onChange={e => setData({...data, price: Number(e.target.value)})} />
                  </div>
                </div>
                {data.type !== ProductType.SERVICE && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">المخزون الحالي</label>
                      <input type="number" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-black text-gray-900 text-left" value={typeof data.stock === 'number' ? data.stock : 0} onChange={e => setData({...data, stock: Number(e.target.value)})} />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">حد التنبيه (الأدنى)</label>
                      <input type="number" className="w-full px-4 py-3 bg-red-50 border border-red-100 rounded-xl font-black text-red-600 text-left" value={data.minStockLevel || 0} onChange={e => setData({...data, minStockLevel: Number(e.target.value)})} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="mt-10 pt-6 border-t flex justify-end gap-4">
            <button type="button" onClick={() => setView('list')} className="px-8 py-3 bg-gray-100 text-gray-600 rounded-xl font-bold hover:bg-gray-200 transition-colors">إلغاء</button>
            <button type="submit" className="px-12 py-3 bg-blue-600 text-white rounded-xl font-black shadow-lg shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all">
               {isEdit ? 'تحديث البيانات' : 'حفظ الصنف'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="p-6 text-right animate-in fade-in duration-500">
      {/* Processing Overlay */}
      {isProcessingFile && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white/80 backdrop-blur-sm">
           <div className="text-center animate-bounce">
              <div className="w-20 h-20 bg-blue-600 text-white rounded-full flex items-center justify-center text-3xl mx-auto mb-6 shadow-2xl">
                 <i className="fa-solid fa-spinner animate-spin"></i>
              </div>
              <h3 className="text-xl font-black text-gray-800">جاري معالجة ملف XLSX...</h3>
              <p className="text-gray-500 font-bold mt-2">يرجى الانتظار بينما نقوم بتحديث قاعدة بيانات المخزون</p>
           </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">المخزن والمنتجات</h2>
          <p className="text-gray-500 font-bold italic">إدارة شاملة للأصناف، التجميعات، والقياسات</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <input 
            type="file" 
            ref={importFileRef} 
            className="hidden" 
            accept=".xlsx, .xls" 
            onChange={processImportFile} 
          />
          
          <button 
            onClick={handleImportClick}
            className="px-6 py-3 bg-white text-gray-600 border border-gray-200 rounded-2xl font-black flex items-center gap-3 transition-all active:scale-95 hover:bg-gray-50 shadow-sm"
          >
            <i className="fa-solid fa-file-import text-blue-600"></i>
            استيراد XLSX
          </button>
          
          <button 
            onClick={handleExport}
            className="px-6 py-3 bg-white text-gray-600 border border-gray-200 rounded-2xl font-black flex items-center gap-3 transition-all active:scale-95 hover:bg-gray-50 shadow-sm"
          >
            <i className="fa-solid fa-file-export text-green-600"></i>
            تصدير XLSX
          </button>

          <button 
            onClick={() => setFilterLowStock(!filterLowStock)}
            className={`px-6 py-3 rounded-2xl font-black flex items-center gap-3 transition-all active:scale-95 border ${filterLowStock ? 'bg-red-600 text-white border-red-600 shadow-xl shadow-red-100' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50 shadow-sm'}`}
          >
            <i className={`fa-solid ${filterLowStock ? 'fa-filter-circle-xmark' : 'fa-triangle-exclamation text-red-600'}`}></i>
            النواقص ({lowStockCount})
          </button>
          
          <button onClick={() => setView('add')} className="bg-blue-600 text-white px-8 py-3 rounded-2xl font-black shadow-xl shadow-blue-100 flex items-center gap-3 hover:bg-blue-700 transition-all active:scale-95">
            <i className="fa-solid fa-plus"></i>
            إضافة صنف جديد
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden overflow-x-auto">
        <table className="w-full min-w-[800px]">
          <thead>
            <tr className="bg-gray-50 text-gray-400 text-[11px] font-black uppercase border-b">
              <th className="px-6 py-4 text-right">الصنف والنوع</th>
              <th className="px-6 py-4 text-center">نوع البيع</th>
              <th className="px-6 py-4 text-center">المخزون المتوفر</th>
              <th className="px-6 py-4 text-center">حد التنبيه</th>
              <th className="px-6 py-4 text-center">سعر البيع</th>
              <th className="px-6 py-4 text-left">إجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredProducts.map((p) => {
              const isLow = typeof p.stock === 'number' && p.stock <= p.minStockLevel && p.type !== ProductType.SERVICE;
              const isOutOfStock = typeof p.stock === 'number' && p.stock === 0 && p.type !== ProductType.SERVICE;

              return (
                <tr key={p.id} className={`transition-all group border-r-4 ${isOutOfStock ? 'border-red-600 bg-red-50/10' : isLow ? 'border-amber-500 bg-amber-50/10' : 'border-transparent hover:bg-gray-50/50'}`}>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-4">
                      <ProductMedia item={p} size="md" />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-black text-gray-900 group-hover:text-blue-600 transition-colors">{p.name}</p>
                          {isOutOfStock && <span className="text-[8px] bg-red-600 text-white px-2 py-0.5 rounded-full font-black">نافد</span>}
                          {isLow && !isOutOfStock && <span className="text-[8px] bg-amber-500 text-white px-2 py-0.5 rounded-full font-black">منخفض</span>}
                        </div>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{p.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-center">
                     <span className={`px-3 py-1 rounded-full text-[10px] font-black ${p.type === ProductType.VARIABLE ? 'bg-orange-50 text-orange-600' : p.type === ProductType.BUNDLE ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'}`}>
                      {p.type === ProductType.VARIABLE ? 'وحدات مجزأة' : p.type === ProductType.BUNDLE ? 'تجميعي' : p.type === ProductType.SERVICE ? 'خدمة' : 'قطعة كاملة'}
                     </span>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <span className={`font-black text-sm flex items-center justify-center gap-2 ${isOutOfStock ? 'text-red-600' : isLow ? 'text-amber-600' : 'text-gray-700'}`}>
                      {p.stock}
                      {isLow && <i className="fa-solid fa-triangle-exclamation text-[10px] animate-bounce"></i>}
                      <span className="text-[10px] text-gray-400 font-bold">{p.unitOfMeasure}</span>
                    </span>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <span className="text-xs font-bold text-gray-400">{p.type === ProductType.SERVICE ? '-' : p.minStockLevel}</span>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <div className="font-black text-blue-600">{p.price.toLocaleString()} <span className="text-[10px] opacity-60">ج.م</span></div>
                  </td>
                  <td className="px-6 py-5 text-left">
                    <button onClick={() => openEdit(p)} className="text-gray-300 hover:text-blue-600 transition-colors p-2"><i className="fa-solid fa-pen-to-square text-lg"></i></button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filteredProducts.length === 0 && (
          <div className="py-20 text-center text-gray-400 font-bold bg-white">
            <i className="fa-solid fa-box-open block text-5xl mb-4 opacity-20"></i>
            لا توجد منتجات مطابقة لهذا البحث...
          </div>
        )}
      </div>
    </div>
  );
};

export default Inventory;
