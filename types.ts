
export enum ProductType {
  STANDARD = 'STANDARD', // منتج عادي بالقطعة
  SERVICE = 'SERVICE',  // خدمة
  BUNDLE = 'BUNDLE',   // منتج مجمع من عدة أصناف
  VARIABLE = 'VARIABLE' // منتج بالوزن أو القياس (كسور)
}

export interface ProductComponent {
  productId: string;
  quantity: number;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  type: ProductType;
  costPrice: number;
  unitPrice: number;
  stock: number;
  categoryId: string;
  image?: string;
  unitOfMeasure?: string; // متر، كيلو، قطعة، لتر
  isFractional?: boolean; // هل يقبل البيع بالكسور؟
  components?: ProductComponent[]; // للمنتجات المجمعة
  laborCost?: number; // تكلفة المصنعية أو التجميع
}

export interface Category {
  id: string;
  name: string;
  parentId?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  discount: number; // percentage
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  totalSpent: number;
  balance: number; // Positive means they owe money
  lastVisit: number;
}

export interface Sale {
  id: string;
  items: CartItem[];
  total: number;
  tax: number;
  grandTotal: number;
  customerId?: string;
  timestamp: number;
  location?: { lat: number; lng: number };
}

export interface UserSettings {
  businessName: string;
  logo: string;
  currency: string;
  taxEnabled: boolean;
  taxRate: number; // e.g., 14 for 14%
}
