export type PhoneSortOption = 'latest' | 'most_visited' | 'price_asc' | 'price_desc';

export type PhoneStatus = 'draft' | 'published' | 'out_of_stock' | 'archived';

export type PhoneCondition = 'brand_new' | 'like_new' | 'refurbished' | 'used';

export interface PhoneImage {
  id: number;
  url: string;
  altText: string | null;
  sortOrder: number;
  isPrimary: boolean;
}

export interface PhoneShopReference {
  id: number;
  name: string;
  slug: string;
  websiteUrl: string | null;
  location: string | null;
  isVerified: boolean;
  shopPrice: string | null;
  productUrl: string | null;
  inStock: boolean;
  notes: string | null;
}

export interface PhoneSpecs {
  ram: string | null;
  storage: string | null;
  display: string | null;
  processor: string | null;
  camera: string | null;
  battery: string | null;
}

export interface PhoneSummary {
  id: number;
  name: string;
  slug: string;
  brand: string;
  sku: string | null;
  price: string;
  discountPrice: string | null;
  currency: string;
  stockQuantity: number;
  status: PhoneStatus;
  condition: PhoneCondition;
  isFeatured: boolean;
  shortSpecification: string;
  ram: string | null;
  storage: string | null;
  camera?: string | null;
  viewsCount: number;
  primaryImage: PhoneImage | null;
  shopsCount?: number;
  imagesCount?: number;
  createdAt: string | null;
}

export interface PhoneDetail {
  id: number;
  name: string;
  slug: string;
  brand: string;
  sku: string | null;
  price: string;
  discountPrice: string | null;
  currency: string;
  stockQuantity: number;
  status: PhoneStatus;
  condition: PhoneCondition;
  isFeatured: boolean;
  shortSpecification: string;
  specs: PhoneSpecs;
  detailedSpecification: string;
  viewsCount: number;
  images: PhoneImage[];
  shops: PhoneShopReference[];
  createdAt: string | null;
  updatedAt: string | null;
}

export interface BrandSummary {
  id?: number;
  name: string;
  slug?: string;
  logoUrl?: string | null;
  phonesCount: number;
}

export type PhoneCollectionKind = 'value' | 'budget' | 'reasonable';

export interface PhonesQueryParams {
  search?: string;
  brand?: string;
  featured?: boolean;
  collection?: PhoneCollectionKind;
  sort?: PhoneSortOption;
  page?: number;
  perPage?: number;
}
