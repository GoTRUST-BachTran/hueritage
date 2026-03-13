import { Link } from 'react-router-dom';
import { Facebook, Instagram, Youtube, Mail } from 'lucide-react';

const footerLinks = {
  'Tour & Hoạt động': [
    { to: '/tours?region=hue', label: 'Tour Huế' },
    { to: '/tours?region=da-nang', label: 'Tour Đà Nẵng' },
    { to: '/tours?category=food', label: 'Tour ẩm thực' },
    { to: '/tours?category=culture', label: 'Tour văn hóa' },
    { to: '/tours?category=adventure', label: 'Tour phiêu lưu' },
  ],
  'Điểm đến': [
    { to: '/destinations/hue', label: 'Huế' },
    { to: '/destinations/da-nang', label: 'Đà Nẵng' },
    { to: '/destinations/hoi-an', label: 'Hội An' },
    { to: '/destinations/phong-nha', label: 'Phong Nha' },
    { to: '/destinations/bach-ma', label: 'Bạch Mã' },
  ],
  'Hỗ trợ': [
    { to: '/about', label: 'Về chúng tôi' },
    { to: '/contact', label: 'Liên hệ' },
    { to: '/faq', label: 'Câu hỏi thường gặp' },
    { to: '/terms', label: 'Điều khoản sử dụng' },
    { to: '/privacy', label: 'Chính sách bảo mật' },
  ],
};

const socialLinks = [
  { icon: Facebook, href: '#', label: 'Facebook' },
  { icon: Instagram, href: '#', label: 'Instagram' },
  { icon: Youtube, href: '#', label: 'YouTube' },
  { icon: Mail, href: 'mailto:info@hueritage.com', label: 'Email' },
];

export default function Footer() {
  return (
    <footer className="border-t bg-navy-900 text-gray-300">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link to="/" className="text-2xl font-bold">
              <span className="text-primary-400">Hue</span>
              <span className="text-white">ritage</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-gray-400">
              Khám phá di sản văn hóa miền Trung Việt Nam. Tour du lịch Huế & Đà Nẵng
              đích thực cùng hướng dẫn viên địa phương.
            </p>

            {/* Social */}
            <div className="mt-5 flex gap-3">
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-navy-800 p-2 text-gray-400 transition hover:bg-navy-700 hover:text-white"
                  aria-label={label}
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white">{title}</h3>
              <ul className="mt-3 space-y-2">
                {links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="text-sm text-gray-400 transition hover:text-primary-400">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-navy-800 pt-8 sm:flex-row">
          <p className="text-xs text-gray-500">
            &copy; {new Date().getFullYear()} Hueritage. All rights reserved.
          </p>
          <p className="text-xs text-gray-500">
            hueritage.com — Huế, Việt Nam
          </p>
        </div>
      </div>
    </footer>
  );
}
