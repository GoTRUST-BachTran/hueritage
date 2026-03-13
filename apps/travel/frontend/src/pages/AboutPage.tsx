import { Users, Award, Globe, Heart, MapPin, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-navy-900 to-primary-900 px-4 py-16 text-center text-white sm:py-24">
        <h1 className="font-display text-4xl font-bold sm:text-5xl">Về Hueritage</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-300">
          Chúng tôi là đội ngũ người Huế yêu quê hương, mong muốn chia sẻ vẻ đẹp
          di sản văn hóa miền Trung Việt Nam với du khách khắp nơi.
        </p>
      </section>

      {/* Stats */}
      <section className="mx-auto -mt-8 max-w-4xl px-4">
        <div className="grid gap-4 rounded-2xl bg-white p-6 shadow-lg sm:grid-cols-4">
          {[
            { icon: Users, value: '2,000+', label: 'Khách hàng hài lòng' },
            { icon: Star, value: '4.8', label: 'Đánh giá trung bình' },
            { icon: Globe, value: '30+', label: 'Điểm đến' },
            { icon: Award, value: '5+', label: 'Năm kinh nghiệm' },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className="text-center">
              <Icon className="mx-auto h-6 w-6 text-primary-600" />
              <p className="mt-2 text-2xl font-bold text-navy-900">{value}</p>
              <p className="text-sm text-navy-500">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Story */}
      <section className="mx-auto max-w-4xl px-4 py-16">
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-navy-900">Câu chuyện của chúng tôi</h2>
            <div className="mt-4 space-y-4 text-navy-600 leading-relaxed">
              <p>
                <strong className="text-navy-900">Hueritage</strong> ra đời từ tình yêu với cố đô Huế — 
                nơi lưu giữ di sản văn hóa phong phú nhất Việt Nam. Tên gọi là sự kết hợp 
                giữa "Huế" và "Heritage" (di sản).
              </p>
              <p>
                Chúng tôi tin rằng du lịch không chỉ là tham quan, mà là trải nghiệm. 
                Mỗi tour được thiết kế để du khách cảm nhận được hồn cốt của vùng đất mình đến.
              </p>
              <p>
                Từ ẩm thực cung đình đến đèo Hải Vân huyền thoại, từ Đại Nội cổ kính 
                đến biển Đà Nẵng xanh ngắt — hãy để chúng tôi dẫn bạn đi.
              </p>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl">
            <img
              src="https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=600&h=500&fit=crop"
              alt="Huế"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-gray-50 px-4 py-16">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-center text-2xl font-bold text-navy-900">Giá trị cốt lõi</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {[
              { icon: Heart, title: 'Đam mê', desc: 'Yêu quê hương, yêu văn hóa. Mỗi tour là một câu chuyện chúng tôi tự hào kể.' },
              { icon: MapPin, title: 'Địa phương', desc: 'Đội ngũ 100% người Huế & Đà Nẵng — hiểu từng ngõ nhỏ, từng món ăn.' },
              { icon: Star, title: 'Chất lượng', desc: 'Nhóm nhỏ, hướng dẫn tận tâm. Đảm bảo trải nghiệm tốt nhất cho từng khách.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-xl bg-white p-6 shadow-sm">
                <Icon className="h-8 w-8 text-primary-600" />
                <h3 className="mt-3 text-lg font-semibold text-navy-900">{title}</h3>
                <p className="mt-2 text-sm text-navy-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-navy-900">Hãy cùng khám phá!</h2>
        <p className="mt-2 text-navy-500">Liên hệ ngay để lên kế hoạch cho chuyến đi tiếp theo</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/tours" className="rounded-full bg-primary-600 px-6 py-3 font-semibold text-white transition hover:bg-primary-700">
            Xem tour
          </Link>
          <Link to="/contact" className="rounded-full border-2 border-navy-900 px-6 py-3 font-semibold text-navy-900 transition hover:bg-navy-900 hover:text-white">
            Liên hệ
          </Link>
        </div>
      </section>
    </div>
  );
}
