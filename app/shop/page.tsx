'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Search, SlidersHorizontal, Sparkles, Filter } from 'lucide-react';
import ProductCard from '@/components/products/ProductCard';
import mockStore, { MockProduct } from '@/lib/db/mockStore';

export default function ShopPage() {
  const [products, setProducts] = useState<any[]>(() =>
    mockStore.products.filter((p) => p.isPublished !== false)
  );
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSort, setSelectedSort] = useState<string>('featured');
  const [onlySale, setOnlySale] = useState(false);
  const [onlyInStock, setOnlyInStock] = useState(false);

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);
        const res = await fetch('/api/admin/products?publishedOnly=true');
        const data = await res.json();
        if (data.success && Array.isArray(data.products)) {
          setProducts(data.products.filter((p: any) => p.isPublished !== false));
        }
      } catch (err) {
        console.warn('Failed to load products dynamically:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  const categories = [
    { id: 'all', label: 'All Formulations' },
    { id: 'cat_beverages', label: 'Caffeine-Free Cophee' },
    { id: 'cat_skincare', label: 'Botanical Skincare & Oils' },
  ];

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        // Exclude unpublished/draft products strictly
        if (product.isPublished === false) return false;

        // Category filter
        if (selectedCategory !== 'all' && product.categoryId !== selectedCategory) {
          return false;
        }
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesName = product.name.toLowerCase().includes(q);
          const matchesDesc = product.description.toLowerCase().includes(q);
          const matchesIngredients = product.ingredients?.toLowerCase().includes(q);
          if (!matchesName && !matchesDesc && !matchesIngredients) return false;
        }
        // Sale filter
        if (onlySale && (!product.salePrice || product.salePrice >= product.price)) {
          return false;
        }
        // Stock filter
        if (onlyInStock && (product.stockQuantity ?? 0) <= 0) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const priceA = a.salePrice || a.price;
        const priceB = b.salePrice || b.price;

        if (selectedSort === 'price_asc') return priceA - priceB;
        if (selectedSort === 'price_desc') return priceB - priceA;
        if (selectedSort === 'name_asc') return a.name.localeCompare(b.name);
        return (a.displayOrder || 0) - (b.displayOrder || 0); // default featured by priority
      });
  }, [products, searchQuery, selectedCategory, selectedSort, onlySale, onlyInStock]);

  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF4EB] text-[#18130E] dark:text-white min-h-screen py-12 pt-28 sm:pt-36 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Title */}
        <div className="text-center space-y-4 mb-12">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/40 border border-amber-600/30 dark:border-amber-500/30 text-amber-900 dark:text-amber-300 text-xs tracking-[0.3em] uppercase font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Curated Collection</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
            THE APOTHECARY & SHOP
          </h1>

          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto font-light">
            Explore our signature caffeine-free Cophee instant elixirs and artisanal cold-pressed botanical face oils.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/30 dark:border-amber-500/20 p-4 sm:p-6 rounded-md mb-12 space-y-6 shadow-[0_4px_25px_rgba(184,134,11,0.06)] dark:shadow-xl">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
            {/* Search Input */}
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by formulation, ingredient, or ritual..."
                className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white text-xs rounded focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
              />
            </div>

            {/* Sort Select */}
            <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
              <span className="text-xs text-zinc-600 dark:text-zinc-400 uppercase tracking-wider hidden sm:inline-block">
                Sort By:
              </span>
              <select
                value={selectedSort}
                onChange={(e) => setSelectedSort(e.target.value)}
                className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-amber-800 dark:text-amber-300 text-xs rounded px-3 py-2.5 focus:outline-none focus:border-amber-500"
              >
                <option value="featured">Featured Collection</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name_asc">Name: A to Z</option>
              </select>
            </div>
          </div>

          {/* Categories Tabs & Toggle Filters */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-4 py-2 text-xs font-semibold tracking-wider uppercase rounded-sm transition-all ${
                      isSelected
                        ? 'bg-gold-gradient text-black shadow-md font-bold'
                        : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-400 hover:text-black dark:hover:text-white border border-zinc-300 dark:border-zinc-800'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center space-x-6 text-xs text-zinc-600 dark:text-zinc-400">
              <label className="flex items-center space-x-2 cursor-pointer hover:text-black dark:hover:text-white transition-colors">
                <input
                  type="checkbox"
                  checked={onlySale}
                  onChange={(e) => setOnlySale(e.target.checked)}
                  className="rounded border-zinc-300 dark:border-zinc-700 text-amber-500 focus:ring-amber-400 bg-white dark:bg-zinc-950"
                />
                <span>Privilege Offers Only</span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer hover:text-black dark:hover:text-white transition-colors">
                <input
                  type="checkbox"
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                  className="rounded border-zinc-300 dark:border-zinc-700 text-amber-500 focus:ring-amber-400 bg-white dark:bg-zinc-950"
                />
                <span>In Stock Only</span>
              </label>
            </div>
          </div>
        </div>

        {/* Results Count & Product Grid */}
        <div className="mb-4 flex justify-between items-center text-xs text-zinc-500">
          <span>Showing {filteredProducts.length} results</span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white dark:bg-[#0C0C0E] border border-zinc-200 dark:border-zinc-800 rounded-md p-16 text-center space-y-4 shadow-sm">
            <Filter className="w-8 h-8 text-zinc-400 dark:text-zinc-600 mx-auto" />
            <h3 className="font-serif-luxury text-lg text-zinc-800 dark:text-zinc-300">No Formulations Match Your Criteria</h3>
            <p className="text-xs text-zinc-500">Try resetting your filters or search keywords.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setOnlySale(false);
                setOnlyInStock(false);
              }}
              className="px-6 py-2.5 bg-amber-50 dark:bg-zinc-900 border border-amber-500/40 text-amber-900 dark:text-amber-400 text-xs uppercase tracking-wider rounded hover:bg-amber-500 hover:text-white dark:hover:bg-zinc-800"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div
            className={
              filteredProducts.length === 1
                ? 'flex justify-center max-w-xs sm:max-w-sm mx-auto'
                : filteredProducts.length === 2
                ? 'grid grid-cols-2 max-w-xl sm:max-w-2xl mx-auto gap-3 sm:gap-6 lg:gap-8'
                : filteredProducts.length === 3
                ? 'grid grid-cols-2 lg:grid-cols-3 max-w-3xl sm:max-w-4xl mx-auto gap-3 sm:gap-6 lg:gap-8'
                : 'grid grid-cols-2 lg:grid-cols-4 max-w-7xl mx-auto gap-3 sm:gap-6 lg:gap-8'
            }
          >
            {filteredProducts.map((product) => (
              <div key={product.id} className={filteredProducts.length === 1 ? 'w-full max-w-sm' : 'w-full'}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
