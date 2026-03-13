import { Mail, Phone, MapPin, Clock, MessageCircle } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';

export default function ContactPage() {
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    // TODO: Call API
    setTimeout(() => {
      setLoading(false);
      toast.success('Gửi thành công! Chúng tôi sẽ liên hệ lại trong vòng 24 giờ.');
      (e.target as HTMLFormElement).reset();
    }, 1000);
  }

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-navy-900 to-primary-900 px-4 py-16 text-center text-white">
        <h1 className="font-display text-4xl font-bold">Liên hệ</h1>
        <p className="mt-3 text-gray-300">Gửi yêu cầu để được tư vấn tour miễn phí</p>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="grid gap-10 md:grid-cols-5">
          {/* Contact info */}
          <div className="md:col-span-2 space-y-6">
            <h2 className="text-xl font-bold text-navy-900">Thông tin liên hệ</h2>

            {[
              { icon: MapPin, label: 'Địa chỉ', value: 'TP. Huế, Thừa Thiên Huế, Việt Nam' },
              { icon: Mail, label: 'Email', value: 'info@hueritage.com' },
              { icon: Phone, label: 'Hotline', value: '0234-xxx-xxxx' },
              { icon: Clock, label: 'Giờ làm việc', value: 'T2–T7: 8:00–18:00' },
              { icon: MessageCircle, label: 'Zalo', value: 'Hueritage Travel' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <div className="rounded-lg bg-primary-50 p-2">
                  <Icon className="h-5 w-5 text-primary-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-navy-900">{label}</p>
                  <p className="text-sm text-navy-500">{value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Form */}
          <div className="md:col-span-3">
            <div className="rounded-2xl border bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-navy-900">Gửi yêu cầu tư vấn</h2>
              <p className="mt-1 text-sm text-navy-500">Chúng tôi sẽ phản hồi trong vòng 24 giờ</p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-navy-700">Họ tên *</label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                      placeholder="Nguyễn Văn A"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-navy-700">Email *</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                      placeholder="email@example.com"
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-navy-700">Số điện thoại</label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                      placeholder="0xxx-xxx-xxx"
                    />
                  </div>
                  <div>
                    <label htmlFor="guests" className="block text-sm font-medium text-navy-700">Số người dự kiến</label>
                    <select
                      id="guests"
                      name="guests"
                      className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none"
                    >
                      <option>1–2 người</option>
                      <option>3–5 người</option>
                      <option>6–10 người</option>
                      <option>10+ người</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="interest" className="block text-sm font-medium text-navy-700">Quan tâm đến</label>
                  <select
                    id="interest"
                    name="interest"
                    className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none"
                  >
                    <option>Tour Huế</option>
                    <option>Tour Đà Nẵng</option>
                    <option>Tour ẩm thực</option>
                    <option>Tour văn hóa & lịch sử</option>
                    <option>Tour phiêu lưu</option>
                    <option>Tư vấn lịch trình tổng hợp</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-navy-700">Nội dung *</label>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    required
                    className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                    placeholder="Cho chúng tôi biết bạn muốn trải nghiệm gì..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-primary-600 py-3 font-semibold text-white transition hover:bg-primary-700 disabled:opacity-50"
                >
                  {loading ? 'Đang gửi...' : 'Gửi yêu cầu'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
