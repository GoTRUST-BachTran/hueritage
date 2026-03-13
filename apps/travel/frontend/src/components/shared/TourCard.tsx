import { Star, Clock, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';

export interface TourCardProps {
  id: string;
  slug: string;
  title: string;
  image: string;
  rating: number;
  reviewCount: number;
  duration: string;
  price: number;
  discountPrice?: number;
  badge?: 'bestseller' | 'likely-to-sell-out' | 'skip-line';
  location: string;
}

const badgeConfig = {
  bestseller: { label: 'Bestseller', className: 'badge-bestseller' },
  'likely-to-sell-out': { label: 'Sắp hết chỗ', className: 'badge-likely-to-sell-out' },
  'skip-line': { label: 'Ưu tiên', className: 'badge-skip-line' },
};

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount) + '₫';
}

export default function TourCard({
  slug,
  title,
  image,
  rating,
  reviewCount,
  duration,
  price,
  discountPrice,
  badge,
  location,
}: TourCardProps) {
  const [liked, setLiked] = useState(false);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl bg-white card-hover">
      {/* Image */}
      <Link to={`/tours/${slug}`} className="relative aspect-[4/3] overflow-hidden">
        <img
          src={image}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        {/* Badge */}
        {badge && (
          <span className={`absolute left-3 top-3 ${badgeConfig[badge].className}`}>
            {badgeConfig[badge].label}
          </span>
        )}
        {/* Wishlist */}
        <button
          onClick={(e) => {
            e.preventDefault();
            setLiked(!liked);
          }}
          className="absolute right-3 top-3 rounded-full bg-white/80 p-2 backdrop-blur-sm transition hover:bg-white"
          aria-label="Thêm vào yêu thích"
        >
          <Heart
            className={`h-4 w-4 ${liked ? 'fill-red-500 text-red-500' : 'text-navy-600'}`}
          />
        </button>
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        {/* Location */}
        <p className="text-xs font-medium uppercase tracking-wide text-navy-400">{location}</p>

        {/* Title */}
        <Link to={`/tours/${slug}`}>
          <h3 className="mt-1 line-clamp-2 text-[15px] font-semibold leading-snug text-navy-900 group-hover:text-primary-600">
            {title}
          </h3>
        </Link>

        {/* Rating */}
        <div className="mt-2 flex items-center gap-1.5">
          <div className="flex items-center gap-0.5">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="text-sm font-semibold text-navy-900">{rating.toFixed(1)}</span>
          </div>
          <span className="text-sm text-navy-400">({reviewCount.toLocaleString('vi-VN')} đánh giá)</span>
        </div>

        {/* Duration */}
        <div className="mt-1.5 flex items-center gap-1 text-sm text-navy-500">
          <Clock className="h-3.5 w-3.5" />
          <span>{duration}</span>
        </div>

        {/* Price */}
        <div className="mt-auto pt-3">
          {discountPrice ? (
            <div className="flex items-baseline gap-2">
              <span className="text-sm text-navy-400 line-through">{formatCurrency(price)}</span>
              <span className="text-lg font-bold text-navy-900">
                Từ {formatCurrency(discountPrice)}
              </span>
            </div>
          ) : (
            <p className="text-lg font-bold text-navy-900">
              Từ {formatCurrency(price)}
              <span className="text-sm font-normal text-navy-400"> / người</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
