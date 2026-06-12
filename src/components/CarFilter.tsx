'use client'

import { useState } from 'react'
import { FiSearch, FiFilter, FiX, FiChevronDown } from 'react-icons/fi'
import { CAR_BRANDS, CAR_CATEGORIES } from '@/utils/constants'

interface FilterState {
  search: string
  brand: string
  transmission: string
  category: string
  minPrice: string
  maxPrice: string
  available: string
}

interface CarFilterProps {
  filters: FilterState
  onFilterChange: (key: keyof FilterState, value: string) => void
  onReset: () => void
  totalResults: number
}

function FilterContent({
  filters,
  onFilterChange,
  onReset,
}: {
  filters: FilterState
  onFilterChange: (key: keyof FilterState, value: string) => void
  onReset: () => void
}) {
  const hasActiveFilters = Object.values(filters).some(Boolean)

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="space-y-2">
        <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider">
          Cari Mobil
        </label>
        <div className="relative">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 z-10" size={14} aria-hidden />
          <input
            id="filter-search"
            type="text"
            placeholder="Nama mobil atau brand..."
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
            className="h-12 w-full rounded-xl border border-slate-700/60 bg-slate-900/40 pl-12 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 focus:bg-slate-800/80 transition-all duration-200"
          />
        </div>
      </div>

      {/* Availability */}
      <div>
        <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
          Ketersediaan
        </label>
        <div className="flex gap-2">
          {[
            { value: '', label: 'Semua' },
            { value: 'true', label: 'Tersedia' },
            { value: 'false', label: 'Disewa' },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => onFilterChange('available', opt.value)}
              className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                filters.available === opt.value
                  ? 'bg-brand-600 text-white'
                  : 'glass border border-white/10 text-slate-400 hover:text-white hover:border-brand-500/30'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div>
        <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
          Kategori
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onFilterChange('category', '')}
            className={`py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
              !filters.category
                ? 'bg-brand-600 text-white'
                : 'glass border border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            Semua
          </button>
          {CAR_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => onFilterChange('category', filters.category === cat ? '' : cat)}
              className={`py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                filters.category === cat
                  ? 'bg-brand-600 text-white'
                  : 'glass border border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Brand */}
      <div>
        <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
          Brand
        </label>
        <div className="relative">
          <select
            id="filter-brand"
            value={filters.brand}
            onChange={(e) => onFilterChange('brand', e.target.value)}
            className="input-dark text-sm appearance-none pr-9"
          >
            <option value="">Semua Brand</option>
            {CAR_BRANDS.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
          <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={14} />
        </div>
      </div>

      {/* Transmission */}
      <div>
        <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
          Transmisi
        </label>
        <div className="flex gap-2">
          {[
            { value: '', label: 'Semua' },
            { value: 'automatic', label: 'Matic' },
            { value: 'manual', label: 'Manual' },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => onFilterChange('transmission', opt.value)}
              className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                filters.transmission === opt.value
                  ? 'bg-brand-600 text-white'
                  : 'glass border border-white/10 text-slate-400 hover:text-white hover:border-brand-500/30'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
          Rentang Harga / Hari
        </label>
        <div className="flex gap-2 items-center">
          <input
            type="number"
            placeholder="Min"
            value={filters.minPrice}
            onChange={(e) => onFilterChange('minPrice', e.target.value)}
            className="input-dark text-sm flex-1"
            min={0}
            step={50000}
          />
          <span className="text-slate-500 text-sm">–</span>
          <input
            type="number"
            placeholder="Max"
            value={filters.maxPrice}
            onChange={(e) => onFilterChange('maxPrice', e.target.value)}
            className="input-dark text-sm flex-1"
            min={0}
            step={50000}
          />
        </div>
      </div>

      {/* Reset */}
      {hasActiveFilters && (
        <button
          onClick={onReset}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium text-red-400 border border-red-500/20 hover:bg-red-500/10 transition-all duration-200"
        >
          <FiX size={14} />
          Reset Filter
        </button>
      )}
    </div>
  )
}

export default function CarFilter({ filters, onFilterChange, onReset, totalResults }: CarFilterProps) {
  const [showMobileFilter, setShowMobileFilter] = useState(false)

  const hasActiveFilters = Object.values(filters).some(Boolean)

  return (
    <>
      {/* Mobile filter toggle */}
      <div className="lg:hidden mb-4 flex items-center justify-between">
        <p className="text-slate-400 text-sm">
          <span className="text-white font-semibold">{totalResults}</span> mobil ditemukan
        </p>
        <button
          onClick={() => setShowMobileFilter(!showMobileFilter)}
          className="flex items-center gap-2 glass border border-white/10 px-4 py-2 rounded-xl text-sm text-slate-300 hover:text-white"
        >
          <FiFilter size={14} />
          Filter
          {hasActiveFilters && <span className="w-1.5 h-1.5 bg-brand-400 rounded-full" />}
        </button>
      </div>

      {/* Mobile filter panel */}
      {showMobileFilter && (
        <div className="lg:hidden glass border border-white/10 rounded-2xl p-5 mb-6">
          <FilterContent filters={filters} onFilterChange={onFilterChange} onReset={onReset} />
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:block glass border border-white/8 rounded-2xl p-6 sticky top-24 h-fit">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-white font-bold text-base flex items-center gap-2">
            <FiFilter className="text-brand-400" />
            Filter
          </h3>
          {hasActiveFilters && (
            <span className="bg-brand-600 text-white text-xs px-2 py-0.5 rounded-full">Aktif</span>
          )}
        </div>

        <FilterContent filters={filters} onFilterChange={onFilterChange} onReset={onReset} />

        <div className="mt-6 pt-5 border-t border-white/10">
          <p className="text-slate-500 text-xs text-center">
            <span className="text-white font-semibold">{totalResults}</span> mobil ditemukan
          </p>
        </div>
      </div>
    </>
  )
}
