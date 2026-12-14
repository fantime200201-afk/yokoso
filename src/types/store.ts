export type ProductCategory =
  | 'Ladies Fashion'
  | 'Mens Sandal'
  | 'Belt'
  | 'Gift Voucher'
  | 'Best Seller'
  | 'Men Formal Shoe'
  | 'Men Casual Shoe'
  | 'Gents Bag'
  | 'Ladies Bag'
  | 'Scholar School Shoe'
  | 'Shirts';

export type VisualKind =
  | 'photo-black-heel'
  | 'photo-red-wedge'
  | 'photo-tan-sandal'
  | 'photo-black-belt'
  | 'photo-formal-shoes'
  | 'svg-blush-heel'
  | 'svg-ivory-heel'
  | 'svg-brown-double-sandal'
  | 'svg-black-cross-sandal'
  | 'svg-black-buckle-sandal'
  | 'svg-black-patent-belt'
  | 'svg-coffee-belt'
  | 'svg-black-textured-belt'
  | 'svg-green-mule'
  | 'svg-black-wedge'
  | 'svg-tan-wedge'
  | 'svg-voucher-2000'
  | 'svg-voucher-3000'
  | 'svg-voucher-5000'
  | 'svg-voucher-7500'
  | 'svg-gents-bag'
  | 'svg-casual-shoe'
  | 'svg-school-shoe'
  | 'svg-shirt'
  | 'svg-ladies-bag'
  | 'svg-executive-bag';

export interface Product {
  id: string;
  sku: string;
  title: string;
  category: ProductCategory | string;
  collection: 'Men' | 'Women' | 'Children' | 'Accessories' | 'Gift Voucher';
  section?: 'ladies-fashion' | 'mens-sandal' | 'belt' | 'gift-voucher' | 'best-seller' | 'none';
  price: number;
  originalPrice?: number;
  discountLabel?: string;
  visual: VisualKind;
  customImageUrl?: string;
  color: string;
  sizes: string[];
  description: string;
  inStock: boolean;
  isFlashDeal?: boolean;
  isNewArrival?: boolean;
}

export interface CartItem {
  product: Product;
  size: string;
  quantity: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  deliveryZone: 'inside-dhaka' | 'outside-dhaka';
  paymentMethod: 'cod' | 'bkash' | 'nagad' | 'card';
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  total: number;
  status: 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
}

export interface CustomerAccount {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  rewardPoints: number;
  role: 'customer' | 'admin';
}

export interface HeroSlideConfig {
  id: string;
  eyebrow: string;
  headlineTop: string;
  headlineBottom: string;
  discountMain: string;
  discountSub: string;
  badgeBottom: string;
  imageUrl: string;
}

export interface CollectionPromoConfig {
  id: string;
  title: string;
  subtitle: string;
  visual: VisualKind;
  customImageUrl?: string;
  filterType: 'collection' | 'category';
  filterValue: string;
}

export interface TrustFeatureConfig {
  id: string;
  title: string;
  subtitle: string;
}

export interface FooterColumnConfig {
  id: string;
  heading: string;
  links: string[];
}

export interface SiteConfig {
  brandName: string;
  brandTagline: string;
  siteTitle: string;
  logoMode: 'text' | 'image';
  logoImageUrl: string;
  faviconUrl: string;
  primaryColor: string;
  heroBgColor: string;
  tickerItems: string[];
  showTicker: boolean;
  freeDeliveryThreshold: number;
  insideDhakaShipping: number;
  outsideDhakaShipping: number;
  promoCode: string;
  promoDiscountAmount: number;
  heroSlides: HeroSlideConfig[];
  collectionPromos: CollectionPromoConfig[];
  newArrivalBanner: {
    visible: boolean;
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    ctaLabel: string;
  };
  sectionTitles: {
    productsCategory: string;
    ladiesFashion: string;
    mensSandal: string;
    belt: string;
    bestSeller: string;
  };
  sectionVisibility: {
    collectionPromos: boolean;
    newArrivalBanner: boolean;
    productsCategory: boolean;
    ladiesFashion: boolean;
    bentoGrid: boolean;
    mensSandal: boolean;
    belt: boolean;
    giftVoucher: boolean;
    bestSeller: boolean;
  };
  bentoTitles: {
    mensFormal: string;
    executiveBag: string;
    ladiesBag: string;
    formalBelt: string;
    womensFormal: string;
  };
  giftPromo: {
    headlineHighlight: string;
    headlinePrefix: string;
    subtitle: string;
    ctaText: string;
  };
  newsletterText: string;
  trustFeatures: TrustFeatureConfig[];
  paymentLabel: string;
  paymentMethods: string[];
  footerColumns: FooterColumnConfig[];
  supportInfo: {
    heading: string;
    hotline: string;
    hours: string;
    email: string;
  };
  copyrightText: string;
  showFloatingRewards: boolean;
  showFloatingSupport: boolean;
}
