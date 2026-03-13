import { useParams, Link } from 'react-router-dom';
import {
  MapPin, Clock, Star, Users, Heart, Share2,
  Check, Calendar, Shield, ChevronDown, ChevronUp,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { getTourBySlug, tours } from '@/data/mock';
import TourCard from '@/components/shared/TourCard';

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount) + '₫';
}

export default function TourDetailPage() {
  const { slug } = useParams();
  const tour = getTourBySlug(slug ?? '');
  const [liked, setLiked] = useState(false);
  const [expandedDay, setExpandedDay] = useState<number | null>(0);
  const [numAdults, setNumAdults] = useState(2);
  const [numChildren, setNumChildren] = useState(0);

  if (!tour) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <p className="text-5xl font-bold text-primary-600">404</p>
        <h1 className="mt-4 text-xl font-bold text-navy-900">Tour không tồn tại</h1>
        <Link to="/tours" className="mt-4 text-primary-600 hover:underline">← Quay lại danh sách tour</Link>
      </div>
    );
  }

  const totalPrice = tour.price * numAdults + Math.round(tour.price * 0.5) * numChildren;
  const relatedTours = tours.filter((t) => t.id !== tour.id && t.region === tour.region).slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-navy-400">
        <Link to="/" className="hover:text-primary-600">Trang chủ</Link>
        <span>/</span>
        <Link to="/tours" className="hover:text-primary-600">Tour</Link>
        <span>/</span>
        <span className="text-navy-700">{tour.location}</span>
      </nav>

      {/* Title row */}
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="flex-1">
          {tour.badge && (
            <span className={`mb-2 inline-block ${
              tour.badge === 'bestseller' ? 'badge-bestseller' :
              tour.badge === 'likely-to-sell-out' ? 'badge-likely-to-sell-out' : 'badge-skip-line'
            }`}>
              {tour.badge === 'bestseller' ? 'Bestseller' :
               tour.badge === 'likely-to-sell-out' ? 'Sắp hết chỗ' : 'Ưu tiên'}
            </span>
          )}
          <h1 className="text-2xl font-bold text-navy-900 lg:text-3xl">{tour.title}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-navy-900">{tour.rating}</span>
              <span className="text-navy-400">({tour.reviewCount} đánh giá)</span>
            </div>
            <div className="flex items-center gap-1 text-navy-500">
              <MapPin className="h-4 w-4" /> {tour.location}
            </div>
            <div className="flex items-center gap-1 text-navy-500">
              <Clock className="h-4 w-4" /> {tour.duration}
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => setLiked(!liked)}
            className={`rounded-full border p-2.5 transition ${liked ? 'border-red-200 bg-red-50' : 'border-gray-200 hover:bg-gray-50'}`}
          >
            <Heart className={`h-5 w-5 ${liked ? 'fill-red-500 text-red-500' : 'text-navy-600'}`} />
          </button>
          <button
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              toast.success('Đã copy link');
            }}
            className="rounded-full border border-gray-200 p-2.5 transition hover:bg-gray-50"
          >
            <Share2 className="h-5 w-5 text-navy-600" />
          </button>
        </div>
      </div>

      {/* Hero image */}
      <div className="mt-6 overflow-hidden rounded-2xl">
        <img
          src={tour.image}
          alt={tour.title}
          className="h-[300px] w-full object-cover sm:h-[400px] lg:h-[480px]"
        />
      </div>

      {/* Content grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Description */}
          <section>
            <h2 className="text-xl font-bold text-navy-900">Tổng quan</h2>
            <p className="mt-3 leading-relaxed text-navy-600">{tour.description}</p>
          </section>

          {/* Highlights */}
          {tour.highlights.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-navy-900">Điểm nổi bật</h2>
              <ul className="mt-3 space-y-2">
                {tour.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2 text-navy-600">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" />
                    {h}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Itinerary */}
          <section>
            <h2 className="text-xl font-bold text-navy-900">Lịch trình</h2>
            <div className="mt-4 space-y-3">
              {tour.itinerary.map((item, idx) => (
                <div key={idx} className="rounded-xl border">
                  <button
                    onClick={() => setExpandedDay(expandedDay === idx ? null : idx)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left"
                  >
                    <span className="font-semibold text-navy-900">{item.title}</span>
                    {expandedDay === idx ? (
                      <ChevronUp className="h-4 w-4 text-navy-400" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-navy-400" />
                    )}
                  </button>
                  {expandedDay === idx && (
                    <div className="border-t px-5 py-4 text-sm text-navy-600">
                      {item.description}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Reviews preview */}
          <section>
            <h2 className="text-xl font-bold text-navy-900">Đánh giá</h2>
            <div className="mt-4 flex items-center gap-4">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${i < Math.round(tour.rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`}
                  />
                ))}
              </div>
              <span className="text-lg font-bold text-navy-900">{tour.rating}</span>
              <span className="text-sm text-navy-400">{tour.reviewCount} đánh giá</span>
            </div>
            <p className="mt-3 text-sm text-navy-500 italic">
              Tính năng đánh giá sẽ hiển thị khi kết nối API.
            </p>
          </section>
        </div>

        {/* Booking sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-28 rounded-2xl border bg-white p-6 shadow-md">
            {/* Price */}
            <p className="text-sm text-navy-500">Từ</p>
            <p className="text-3xl font-bold text-navy-900">{formatCurrency(tour.price)}</p>
            <p className="text-sm text-navy-400">/ người</p>

            <div className="my-5 border-t" />

            {/* Date */}
            <label className="block text-sm font-medium text-navy-700">
              <Calendar className="mb-1 inline h-4 w-4" /> Ngày đi
            </label>
            <input
              type="date"
              className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />

            {/* Guests */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-navy-700">Người lớn</label>
                <select
                  value={numAdults}
                  onChange={(e) => setNumAdults(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none"
                >
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-navy-700">Trẻ em</label>
                <select
                  value={numChildren}
                  onChange={(e) => setNumChildren(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none"
                >
                  {Array.from({ length: 11 }, (_, i) => i).map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Total */}
            <div className="mt-5 flex items-baseline justify-between rounded-lg bg-gray-50 p-3">
              <span className="text-sm font-medium text-navy-600">Tổng cộng</span>
              <span className="text-xl font-bold text-navy-900">{formatCurrency(totalPrice)}</span>
            </div>

            {/* CTA */}
            <button
              onClick={() => toast.success('Đặt tour thành công! (Demo)')}
              className="mt-4 w-full rounded-xl bg-primary-600 py-3.5 font-semibold text-white transition hover:bg-primary-700 active:scale-[0.98]"
            >
              Đặt ngay
            </button>

            {/* Trust signals */}
            <div className="mt-4 space-y-2">
              {[
                { icon: Shield, text: 'Hủy miễn phí trước 24h' },
                { icon: Users, text: 'Nhóm nhỏ, trải nghiệm tốt' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 text-xs text-navy-500">
                  <Icon className="h-3.5 w-3.5 text-accent-600" />
                  {text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Related tours */}
      {relatedTours.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-navy-900">Tour tương tự tại {tour.location}</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {relatedTours.map((t) => (
              <TourCard key={t.id} {...t} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
