export interface Img { url?: string; alt?: string; credit?: string; creditUrl?: string }
export interface Seo { title?: string; description?: string; ogImage?: string; noindex?: boolean }
export interface Base { _id: string; name: string; slug: string; seo?: Seo; updatedAt?: string }
export interface Pillar extends Base { shortName?: string; summary?: string; intro?: string; image?: Img; categories: Category[] }
export interface Category extends Base { pillar: any; summary?: string; image?: Img }
export interface Specs { form?: string; mesh?: string; purity?: string; moisture?: string; keySpec?: string; certifications?: string[]; packaging?: string }
export interface Product extends Base, Specs { category: any; images: Img[]; shortDescription?: string; description?: string; fromPrice?: number; industries?: Base[]; related?: Product[] }
export interface Industry extends Base { tagline?: string; altTagline?: string; details?: string; keyPitch?: string; image?: Img; categories?: any[]; products?: Product[] }
export interface Post { title: string; slug: string; excerpt?: string; body?: string; author?: string; image?: Img; publishedAt: string; updatedAt: string; seo?: Seo }
export interface Settings {
  siteName: string; email?: string; whatsapp?: string; address?: string; logo?: Img; wordmark?: Img;
  socials?: { label: string; url: string }[]; certifications?: string[]; ga4Id?: string; searchConsole?: string; defaultOgImage?: string;
}
export interface Bootstrap { settings: Settings; pillars: Pillar[]; industries: Industry[]; site: any }
export interface PageDoc { key: string; title: string; content: any; seo?: Seo }
export interface CatalogItem extends Specs { id: string; name: string; slug: string; pillar: string }

export interface ShopPack { id: string; label: string; options: string[]; price: number; mrp?: number | null; image?: string; stock: number | null }
export interface ShopItem { name: string; slug: string; image: Img | null; summary?: string; category: any; fromPrice: number; inStock: boolean; packs: ShopPack[] }
export interface Paged<T> { rows: T[]; total: number; page: number; pages: number }
export interface CartLine { packId: string; slug: string; image: Img | null; name: string; packLabel: string; price: number; qty: number; stock: number | null; total: number }
export interface CartView { items: CartLine[]; subtotal: number; discount: number; tax: number; total: number }
export interface Customer { phone: string; name: string; company: string; email: string; address: string }

export const inr = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n || 0);
export const productPath = (p: any) => `/food-ingredients/${p.category.pillar.slug}/${p.category.slug}/${p.slug}`;
