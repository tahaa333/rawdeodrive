'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Search, SlidersHorizontal, Sparkles, Filter } from 'lucide-react';
import ProductCard from '@/components/products/ProductCard';
import mockStore, { MockProduct } from '@/lib/db/mockStore';

export default function ShopPage() {
  const [products, setProducts] = useState<any[]>(mockStore.products);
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
        const res = await fetch('/api/admin/products');
        const data = await res.json();
        if (data.success && Array.isArray(data.products)) {
          setProducts(data.products);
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
        return 0; // default featured
      });
  }, [products, searchQuery, selectedCategory, selectedSort, onlySale, onlyInStock]);

  return (
    <div className="bg-[#050505] text-white pt-28 pb-24 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Title */}
        <div className="text-center space-y-4 mb-12">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-950/40 border border-amber-500/30 text-amber-300 text-xs tracking-[0.3em] uppercase font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Curated Collection</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
            THE APOTHECARY & SHOP
          </h1>

          <p className="text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto font-light">
            Explore our signature caffeine-free Cophee instant elixirs and artisanal cold-pressed botanical face oils.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-[#0C0C0E] border border-amber-500/20 p-4 sm:p-6 rounded-md mb-12 space-y-6 shadow-xl">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
            {/* Search Input */}
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by formulation, ingredient, or ritual..."
                className="w-full pl-10 pr-4 py-2.5 bg-zinc-950 border border-zinc-700 text-white text-xs rounded focus:outline-none focus:border-amber-400 placeholder:text-zinc-500"
              />
            </div>

            {/* Sort Select */}
            <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
              <span className="text-xs text-zinc-400 uppercase tracking-wider hidden sm:inline-block">
                Sort By:
              </span>
              <select
                value={selectedSort}
                onChange={(e) => setSelectedSort(e.target.value)}
                className="bg-zinc-950 border border-zinc-700 text-amber-300 text-xs rounded px-3 py-2.5 focus:outline-none focus:border-amber-400"
              >
                <option value="featured">Featured Collection</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name_asc">Name: A to Z</option>
              </select>
            </div>
          </div>

          {/* Categories Tabs & Toggle Filters */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-zinc-800">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-4 py-2 text-xs font-semibold tracking-wider uppercase rounded-sm transition-all ${
                      isSelected
                        ? 'bg-gold-gradient text-black shadow-md'
                        : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center space-x-6 text-xs text-zinc-400">
              <label className="flex items-center space-x-2 cursor-pointer hover:text-white transition-colors">
                <input
                  type="checkbox"
                  checked={onlySale}
                  onChange={(e) => setOnlySale(e.target.checked)}
                  className="rounded border-zinc-700 text-amber-400 focus:ring-amber-400 bg-zinc-950"
                />
                <span>Privilege Offers Only</span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer hover:text-white transition-colors">
                <input
                  type="checkbox"
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                  className="rounded border-zinc-700 text-amber-400 focus:ring-amber-400 bg-zinc-950"
                />
                <span>In Stock Only</span>
              </label>
            </div>
          </div>
        </div>

        {/* Results Count & Product Grid */}
        <div className="mb-4 flex justify-between items-center text-xs text-zinc-500">
          <span>Showing {filteredProducts.length} results</span>
          <span>Complimentary USA Shipping on orders $75+</span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-[#0C0C0E] border border-zinc-800 rounded-md p-16 text-center space-y-4">
            <Filter className="w-8 h-8 text-zinc-600 mx-auto" />
            <h3 className="font-serif-luxury text-lg text-zinc-300">No Formulations Match Your Criteria</h3>
            <p className="text-xs text-zinc-500">Try resetting your filters or search keywords.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setOnlySale(false);
                setOnlyInStock(false);
              }}
              className="px-6 py-2.5 bg-zinc-900 border border-zinc-700 text-amber-400 text-xs uppercase tracking-wider rounded hover:bg-zinc-800"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
