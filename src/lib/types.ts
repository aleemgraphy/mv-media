export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  priceCents: number;
  imageUrl: string;
  imageAlt: string;
  featured: boolean;
};

export type CartItem = {
  productId: string;
  quantity: number;
};
