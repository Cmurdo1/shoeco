export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  bio?: string;
  sellerName?: string;
  sellerBio?: string;
  createdAt: string;
}

export interface Order {
  id: string;
  buyerId: string;
  sellerId: string;
  designId: string;
  listingId?: string;
  price: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  designName: string;
  previewUrl: string;
  createdAt: any;
}

export interface ShoeConfig {
  sole: string;
  body: string;
  laces: string;
  tongue: string;
  lining: string;
  logo: string;
  pattern?: string;
  textures?: {
    sole?: string;
    body?: string;
    laces?: string;
    tongue?: string;
    lining?: string;
    logo?: string;
  };
}

export interface Design {
  id: string;
  ownerId: string;
  name: string;
  config: ShoeConfig;
  previewUrl: string;
  tags?: string[];
  theme?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Listing {
  id: string;
  designId: string;
  sellerId: string;
  sellerName: string;
  name: string;
  previewUrl: string;
  price: number;
  status: 'active' | 'sold' | 'inactive';
  createdAt: any;
}
