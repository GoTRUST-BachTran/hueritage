import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Shield, ThumbsUp, Headphones } from 'lucide-react';
import { useState } from 'react';
import TourCard from '@/components/shared/TourCard';
import DestinationCard from '@/components/shared/DestinationCard';
import CategoryPill from '@/components/shared/CategoryPill';
import { tours, destinations, categories } from '@/data/mock';

export default function HomePage() {
  const navigate = useNavigate();
  const [heroSearch, setHeroSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const featuredTours = tours.filter((t) => t.badge === 'bestseller');
  const filteredTours =
    activeCategory === 'all'
      ? tours.slice(0, 8)
      : tours.filter((t) => t.category === activeCategory);

  function handleHeroSearch(e: React.FormEvent) {
    e.preventDefault();
    if (heroSearch.trim()) {
      navigate(`/tours?search=${encodeURIComponent(heroSearch.trim())}`);
    }
  }

  return (
    <div>
      {/* ===== HERO — GetYourGuide style ===== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-primary-900">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -left-20 -top-20 h-96 w-96 rounded-full bg-primary-500 blur-3xl" />
          <div className="absolute -bottom-20 -right-20 h-96 w-96 rounded-full bg-accent-500 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:py-24 lg:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Khám phá <span className="text-primary-400">Huế</span> & <span className="text-accent-400">Đà Nẵng</span>
            </h1>
            <p className="mt-4 text-lg text-gray-300 sm:text-xl">
              Tour du lịch, ẩm thực, văn hóa — trải nghiệm miền Trung Việt Nam đích thực
            </p>

            {/* Search bar */}
            <form onSubmit={handleHeroSearch} className="mt-8 flex items-center gap-3 sm:mx-auto sm:max-w-xl">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Bạn muốn trải nghiệm gì?"
                  className="w-full rounded-full border-0 bg-white py-4 pl-12 pr-4 text-base text-navy-900 shadow-xl placeholder:text-gray-400 focus:outline-none focus:ring-4 focus:ring-primary-300"
                />
              </div>
              <button
                type="submit"
                className="shrink-0 rounded-full bg-primary-600 px-6 py-4 font-semibold text-white shadow-xl transition hover:bg-primary-700 active:scale-95"
              >
                Tìm kiếm
              </button>
            </form>

            {/* Quick links */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <span className="text-sm text-gray-400">Phổ biến:</span>
              {['Đại Nội Huế', 'Bà Nà Hills', 'Ẩm thực Huế', 'Đèo Hải Vân'].map((tag) => (
                <Link
                  key={tag}
                  to={`/tours?search=${encodeURIComponent(tag)}`}
                  className="rounded-full border border-white/20 px-3 py-1 text-sm text-white/80 transition hover:border-white/40 hover:text-white"
                >
                  {tag}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== USP BAR — trust signals ===== */}
      <section className="border-b bg-gray-50">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-6 px-4 py-5 sm:flex-row sm:gap-12">
          {[
            { icon: Shield, text: 'Đặt chỗ an toàn' },
            { icon: ThumbsUp, text: 'Hủy miễn phí 24h' },
            { icon: Headphones, text: 'Hỗ trợ 24/7' },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-2 text-sm font-medium text-navy-700">
              <Icon className="h-5 w-5 text-accent-600" />
              {text}
            </div>
          ))}
        </div>
      </section>

      {/* ===== TOP DESTINATIONS ===== */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-navy-900">Điểm đến nổi bật</h2>
            <p className="mt-1 text-navy-500">Khám phá vùng đất di sản miền Trung</p>
          </div>
          <Link to="/destinations" className="hidden items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700 sm:inline-flex">
            Xem tất cả <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {destinations.map((dest) => (
            <DestinationCard key={dest.slug} {...dest} />
          ))}
        </div>
      </section>

      {/* ===== CATEGORY PILLS + TOUR GRID ===== */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="text-2xl font-bold text-navy-900">Tour & Hoạt động</h2>
        <p className="mt-1 text-navy-500">Những trải nghiệm được yêu thích nhất</p>

        {/* Category pills */}
        <div className="mt-6 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((cat) => (
            <CategoryPill
              key={cat.id}
              icon={<span>{cat.icon}</span>}
              label={cat.label}
              active={activeCategory === cat.id}
              onClick={() => setActiveCategory(cat.id)}
            />
          ))}
        </div>

        {/* Tour grid */}
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredTours.map((tour) => (
            <TourCard key={tour.id} {...tour} />
          ))}
        </div>

        {filteredTours.length === 0 && (
          <p className="py-12 text-center text-navy-400">Không có tour nào trong danh mục này.</p>
        )}

        <div className="mt-8 text-center">
          <Link
            to="/tours"
            className="inline-flex items-center gap-2 rounded-full border-2 border-navy-900 px-6 py-3 font-semibold text-navy-900 transition hover:bg-navy-900 hover:text-white"
          >
            Xem tất cả tour <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* ===== FEATURED / BESTSELLER SECTION ===== */}
      <section className="bg-primary-50/50 py-12">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex items-end justify-between">
            <div>
              <span className="badge-bestseller mb-2 inline-block">Bestseller</span>
              <h2 className="text-2xl font-bold text-navy-900">Tour bán chạy nhất</h2>
              <p className="mt-1 text-navy-500">Được du khách đánh giá cao nhất</p>
            </div>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredTours.map((tour) => (
              <TourCard key={tour.id} {...tour} />
            ))}
          </div>
        </div>
      </section>

      {/* ===== WHY HUERITAGE ===== */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="text-center text-2xl font-bold text-navy-900">Tại sao chọn Hueritage?</h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { emoji: '🏛️', title: 'Chuyên gia địa phương', desc: 'Đội ngũ hướng dẫn viên sinh ra và lớn lên tại Huế' },
            { emoji: '💰', title: 'Giá tốt nhất', desc: 'Cam kết giá tốt nhất, hoàn tiền nếu tìm được rẻ hơn' },
            { emoji: '🔒', title: 'Đặt chỗ an toàn', desc: 'Thanh toán bảo mật, xác nhận tức thì' },
            { emoji: '🔄', title: 'Hủy miễn phí', desc: 'Hủy miễn phí trước 24 giờ cho hầu hết tour' },
          ].map(({ emoji, title, desc }) => (
            <div key={title} className="text-center">
              <span className="text-4xl">{emoji}</span>
              <h3 className="mt-3 font-semibold text-navy-900">{title}</h3>
              <p className="mt-1 text-sm text-navy-500">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== CTA BANNER ===== */}
      <section className="bg-navy-900 px-4 py-16 text-center text-white">
        <h2 className="font-display text-3xl font-bold">Sẵn sàng khám phá miền Trung?</h2>
        <p className="mt-3 text-gray-300">Hãy liên hệ để được tư vấn hành trình phù hợp nhất với bạn</p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/tours"
            className="rounded-full bg-primary-600 px-8 py-3.5 font-semibold text-white transition hover:bg-primary-700"
          >
            Xem tour ngay
          </Link>
          <Link
            to="/contact"
            className="rounded-full border-2 border-white/30 px-8 py-3.5 font-semibold text-white transition hover:border-white hover:bg-white/10"
          >
            Liên hệ tư vấn
          </Link>
        </div>
      </section>
    </div>
  );
}
