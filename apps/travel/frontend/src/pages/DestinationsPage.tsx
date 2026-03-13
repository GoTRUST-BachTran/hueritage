import { Link } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import { destinations, getToursByRegion } from '@/data/mock';

export default function DestinationsPage() {
  const regions = [
    {
      key: 'hue' as const,
      name: 'Huế',
      tagline: 'Di sản văn hóa & cung đình',
      description:
        'Cố đô Huế — nơi lưu giữ những di sản hoàng gia, chùa chiền cổ kính, và nền ẩm thực tinh tế bậc nhất Việt Nam.',
      tours: getToursByRegion('hue'),
    },
    {
      key: 'danang' as const,
      name: 'Đà Nẵng',
      tagline: 'Biển xanh & phiêu lưu',
      description:
        'Thành phố đáng sống với bãi biển đẹp, Bà Nà Hills huyền thoại, và những cung đường ven biển ngoạn mục.',
      tours: getToursByRegion('danang'),
    },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-navy-900 to-primary-900 px-4 py-16 text-center text-white">
        <h1 className="font-display text-4xl font-bold">Điểm đến</h1>
        <p className="mt-3 text-gray-300">Khám phá miền Trung Việt Nam cùng Hueritage</p>
      </section>

      {/* Destinations grid */}
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
          {destinations.map((dest) => (
            <Link
              key={dest.slug}
              to={`/tours?search=${encodeURIComponent(dest.name)}`}
              className="group relative overflow-hidden rounded-2xl"
            >
              <div className="aspect-[4/3]">
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-0 w-full p-5">
                <h3 className="text-xl font-bold text-white">{dest.name}</h3>
                <p className="mt-1 text-sm text-gray-200">{dest.tourCount} hoạt động</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Region detail sections */}
      {regions.map((region, idx) => (
        <section
          key={region.key}
          className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
        >
          <div className="mx-auto max-w-6xl px-4 py-14">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary-600" />
              <p className="text-sm font-semibold uppercase tracking-wide text-primary-600">
                {region.tagline}
              </p>
            </div>
            <h2 className="mt-2 text-3xl font-bold text-navy-900">
              Tour tại {region.name}
            </h2>
            <p className="mt-2 max-w-2xl text-navy-500">{region.description}</p>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {region.tours.slice(0, 3).map((tour) => (
                <Link
                  key={tour.slug}
                  to={`/tours/${tour.slug}`}
                  className="card-hover group overflow-hidden rounded-2xl border bg-white"
                >
                  <div className="aspect-[16/10] overflow-hidden">
                    <img
                      src={tour.image}
                      alt={tour.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-navy-900 line-clamp-2">
                      {tour.title}
                    </h3>
                    <div className="mt-2 flex items-center gap-2 text-sm text-navy-500">
                      <span className="font-medium text-primary-600">
                        ⭐ {tour.rating}
                      </span>
                      <span>({tour.reviewCount})</span>
                      <span>·</span>
                      <span>{tour.duration}</span>
                    </div>
                    <p className="mt-2 text-sm text-navy-500">
                      Từ{' '}
                      <span className="text-lg font-bold text-navy-900">
                        {tour.price.toLocaleString('vi-VN')}₫
                      </span>
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            <Link
              to={`/tours?search=${encodeURIComponent(region.name)}`}
              className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700"
            >
              Xem tất cả tour {region.name}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      ))}

      {/* CTA */}
      <section className="bg-primary-600 px-4 py-14 text-center text-white">
        <h2 className="font-display text-3xl font-bold">Chưa biết chọn tour nào?</h2>
        <p className="mt-3 text-primary-100">
          Liên hệ để được tư vấn lịch trình phù hợp với bạn
        </p>
        <Link
          to="/contact"
          className="mt-6 inline-block rounded-full bg-white px-8 py-3 font-semibold text-primary-600 transition hover:bg-primary-50"
        >
          Liên hệ tư vấn
        </Link>
      </section>
    </div>
  );
}
