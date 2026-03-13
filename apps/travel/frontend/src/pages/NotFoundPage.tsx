import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <Compass className="h-16 w-16 text-primary-400 animate-pulse" />
      <p className="mt-4 text-7xl font-bold text-navy-900">404</p>
      <h1 className="mt-3 text-2xl font-bold text-navy-800">Ôi! Lạc đường rồi</h1>
      <p className="mt-2 text-navy-500">
        Trang bạn tìm kiếm không tồn tại. Có thể bạn muốn khám phá Huế hoặc Đà Nẵng?
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          to="/"
          className="rounded-full bg-primary-600 px-6 py-2.5 font-semibold text-white transition hover:bg-primary-700"
        >
          Về trang chủ
        </Link>
        <Link
          to="/tours"
          className="rounded-full border border-navy-200 px-6 py-2.5 font-semibold text-navy-700 transition hover:bg-navy-50"
        >
          Xem tour
        </Link>
      </div>
    </div>
  );
}
