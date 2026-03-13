import { Search, SlidersHorizontal, MapPin } from 'lucide-react';
import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import TourCard from '@/components/shared/TourCard';
import CategoryPill from '@/components/shared/CategoryPill';
import { tours, categories } from '@/data/mock';

const regions = [
  { id: 'all', label: 'Tất cả' },
  { id: 'hue', label: 'Huế' },
  { id: 'da-nang', label: 'Đà Nẵng' },
];

const sortOptions = [
  { value: 'popular', label: 'Phổ biến nhất' },
  { value: 'rating', label: 'Đánh giá cao nhất' },
  { value: 'price-asc', label: 'Giá thấp → cao' },
  { value: 'price-desc', label: 'Giá cao → thấp' },
  { value: 'newest', label: 'Mới nhất' },
];

export default function ToursPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') ?? '';

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState('all');
  const [region, setRegion] = useState('all');
  const [sort, setSort] = useState('popular');

  const filtered = useMemo(() => {
    let result = [...tours];

    // Search
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.location.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q),
      );
    }

    // Category
    if (category !== 'all') {
      result = result.filter((t) => t.category === category);
    }

    // Region
    if (region !== 'all') {
      result = result.filter((t) => t.region === region);
    }

    // Sort
    switch (sort) {
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        result.reverse();
        break;
      default: // popular — sort by reviewCount
        result.sort((a, b) => b.reviewCount - a.reviewCount);
    }

    return result;
  }, [search, category, region, sort]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSearchParams(search ? { search } : {});
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-navy-400">
        <span>Trang chủ</span> <span className="mx-1">/</span>
        <span className="text-navy-900">Tour & Hoạt động</span>
      </nav>

      <h1 className="mt-4 text-3xl font-bold text-navy-900">
        Tour & Hoạt động tại Huế và Đà Nẵng
      </h1>
      <p className="mt-1 text-navy-500">
        {filtered.length} kết quả {search && `cho "${search}"`}
      </p>

      {/* Search + Filters bar */}
      <div className="mt-6 space-y-4">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative max-w-lg">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Tìm tour, hoạt động, điểm đến..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
        </form>

        {/* Filter row */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Region pills */}
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-navy-400" />
            {regions.map((r) => (
              <button
                key={r.id}
                onClick={() => setRegion(r.id)}
                className={`rounded-full px-3 py-1 text-sm font-medium transition ${
                  region === r.id
                    ? 'bg-navy-900 text-white'
                    : 'bg-gray-100 text-navy-600 hover:bg-gray-200'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="hidden h-6 w-px bg-gray-200 sm:block" />

          {/* Sort */}
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-navy-400" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-lg border bg-white px-3 py-1.5 text-sm text-navy-700 focus:border-primary-500 focus:outline-none"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category pills */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <CategoryPill
              key={cat.id}
              icon={<span>{cat.icon}</span>}
              label={cat.label}
              active={category === cat.id}
              onClick={() => setCategory(cat.id)}
            />
          ))}
        </div>
      </div>

      {/* Tour grid */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((tour) => (
          <TourCard key={tour.id} {...tour} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-lg font-medium text-navy-700">Không tìm thấy tour phù hợp</p>
          <p className="mt-1 text-navy-400">Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
          <button
            onClick={() => {
              setSearch('');
              setCategory('all');
              setRegion('all');
              setSearchParams({});
            }}
            className="mt-4 rounded-full bg-primary-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-primary-700"
          >
            Xoá bộ lọc
          </button>
        </div>
      )}
    </div>
  );
}
