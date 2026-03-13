// ============================================
// Mock data — Huế & Đà Nẵng tours
// Sẽ thay bằng API thật sau
// ============================================

export interface Tour {
  id: string;
  slug: string;
  title: string;
  image: string;
  location: string;
  region: string;
  duration: string;
  rating: number;
  reviewCount: number;
  price: number;
  discountPrice?: number;
  badge?: 'bestseller' | 'likely-to-sell-out' | 'skip-line';
  category: string;
  description: string;
  highlights: string[];
  itinerary: { day: number; title: string; description: string }[];
}

export interface Destination {
  slug: string;
  name: string;
  image: string;
  tourCount: number;
}

export interface Category {
  id: string;
  label: string;
  icon: string; // emoji
}

// ============================================
// Categories
// ============================================
export const categories: Category[] = [
  { id: 'all', label: 'Tất cả', icon: '🌟' },
  { id: 'culture', label: 'Văn hóa & Lịch sử', icon: '🏛️' },
  { id: 'food', label: 'Ẩm thực', icon: '🍜' },
  { id: 'nature', label: 'Thiên nhiên', icon: '🌿' },
  { id: 'adventure', label: 'Phiêu lưu', icon: '🚴' },
  { id: 'beach', label: 'Biển & Đảo', icon: '🏖️' },
  { id: 'photography', label: 'Nhiếp ảnh', icon: '📸' },
  { id: 'wellness', label: 'Sức khỏe', icon: '🧘' },
];

// ============================================
// Destinations
// ============================================
export const destinations: Destination[] = [
  {
    slug: 'hue',
    name: 'Huế',
    image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=600&h=800&fit=crop',
    tourCount: 24,
  },
  {
    slug: 'da-nang',
    name: 'Đà Nẵng',
    image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=600&h=800&fit=crop',
    tourCount: 18,
  },
  {
    slug: 'hoi-an',
    name: 'Hội An',
    image: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=600&h=800&fit=crop',
    tourCount: 15,
  },
  {
    slug: 'phong-nha',
    name: 'Phong Nha',
    image: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=600&h=800&fit=crop',
    tourCount: 8,
  },
  {
    slug: 'bach-ma',
    name: 'Bạch Mã',
    image: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=600&h=800&fit=crop',
    tourCount: 5,
  },
];

// ============================================
// Tours
// ============================================
export const tours: Tour[] = [
  {
    id: '1',
    slug: 'hue-imperial-city-full-day',
    title: 'Tour Đại Nội Huế & Lăng Tẩm — Trọn ngày với hướng dẫn viên',
    image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&h=600&fit=crop',
    location: 'Huế',
    region: 'hue',
    duration: '8 giờ',
    rating: 4.9,
    reviewCount: 342,
    price: 650000,
    badge: 'bestseller',
    category: 'culture',
    description: 'Khám phá trọn vẹn Đại Nội Huế, Lăng Tự Đức, Lăng Khải Định và Chùa Thiên Mụ cùng hướng dẫn viên am hiểu lịch sử triều Nguyễn.',
    highlights: ['Tham quan Đại Nội — Hoàng cung triều Nguyễn', 'Lăng Tự Đức với kiến trúc thơ mộng', 'Lăng Khải Định pha trộn Đông-Tây', 'Chùa Thiên Mụ bên bờ sông Hương', 'Bao gồm xe đưa đón & bữa trưa'],
    itinerary: [
      { day: 1, title: 'Sáng: Đại Nội Huế', description: 'Đón khách tại khách sạn. Tham quan Ngọ Môn, Điện Thái Hòa, Tử Cấm Thành.' },
      { day: 1, title: 'Trưa: Ẩm thực Huế', description: 'Thưởng thức bún bò Huế và các món đặc sản địa phương.' },
      { day: 1, title: 'Chiều: Lăng Tẩm', description: 'Tham quan Lăng Tự Đức, Lăng Khải Định. Kết thúc tại Chùa Thiên Mụ.' },
    ],
  },
  {
    id: '2',
    slug: 'hue-street-food-walking-tour',
    title: 'Tour ẩm thực đường phố Huế — Thưởng thức 10+ món đặc sản',
    image: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=800&h=600&fit=crop',
    location: 'Huế',
    region: 'hue',
    duration: '4 giờ',
    rating: 4.8,
    reviewCount: 215,
    price: 450000,
    badge: 'likely-to-sell-out',
    category: 'food',
    description: 'Đắm chìm trong văn hóa ẩm thực Huế qua 10+ món đặc sản: bún bò, bánh bèo, bánh nậm, chè Huế...',
    highlights: ['Thưởng thức 10+ món đặc sản', 'Đi bộ qua các con phố cổ', 'Hướng dẫn viên là người địa phương', 'Nhóm nhỏ tối đa 8 người'],
    itinerary: [
      { day: 1, title: 'Khởi hành từ chợ Đông Ba', description: 'Bắt đầu hành trình từ chợ truyền thống lâu đời nhất Huế.' },
      { day: 1, title: 'Dọc bờ sông Hương', description: 'Thưởng thức bánh bèo, bánh nậm, bánh lọc tại quán local.' },
      { day: 1, title: 'Kết thúc: Chè Huế', description: 'Tráng miệng với chè Huế nổi tiếng.' },
    ],
  },
  {
    id: '3',
    slug: 'da-nang-ba-na-hills',
    title: 'Bà Nà Hills & Cầu Bàn Tay Vàng — Tour trọn ngày từ Đà Nẵng',
    image: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=800&h=600&fit=crop',
    location: 'Đà Nẵng',
    region: 'da-nang',
    duration: '10 giờ',
    rating: 4.7,
    reviewCount: 528,
    price: 850000,
    badge: 'bestseller',
    category: 'adventure',
    description: 'Hành trình lên đỉnh Bà Nà Hills, check-in Cầu Bàn Tay Vàng nổi tiếng thế giới, khám phá làng Pháp và Fantasy Park.',
    highlights: ['Cầu Bàn Tay Vàng — biểu tượng Đà Nẵng', 'Cáp treo dài kỷ lục thế giới', 'Làng Pháp với kiến trúc châu Âu', 'Fantasy Park — công viên giải trí trong nhà', 'Bao gồm vé vào cổng & cáp treo'],
    itinerary: [
      { day: 1, title: 'Sáng: Khởi hành', description: 'Đón tại khách sạn Đà Nẵng, di chuyển lên Bà Nà.' },
      { day: 1, title: 'Trưa: Bà Nà Hills', description: 'Tham quan Cầu Vàng, Vườn hoa Le Jardin, Làng Pháp.' },
      { day: 1, title: 'Chiều: Fantasy Park', description: 'Vui chơi tại Fantasy Park. Trở về Đà Nẵng.' },
    ],
  },
  {
    id: '4',
    slug: 'hue-perfume-river-sunset-cruise',
    title: 'Du thuyền hoàng hôn sông Hương — Nhạc cung đình Huế',
    image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&h=600&fit=crop',
    location: 'Huế',
    region: 'hue',
    duration: '2.5 giờ',
    rating: 4.9,
    reviewCount: 187,
    price: 350000,
    badge: 'skip-line',
    category: 'culture',
    description: 'Trải nghiệm du thuyền trên sông Hương lúc hoàng hôn, thưởng thức nhạc cung đình Huế — di sản phi vật thể UNESCO.',
    highlights: ['Du thuyền riêng trên sông Hương', 'Nhạc cung đình Huế live', 'Ngắm hoàng hôn tuyệt đẹp', 'Cocktail & snack trên thuyền'],
    itinerary: [
      { day: 1, title: 'Lên thuyền', description: 'Check-in tại bến thuyền Tòa Khâm, nhận welcome drink.' },
      { day: 1, title: 'Hành trình', description: 'Thả trôi trên sông Hương, ngắm Chùa Thiên Mụ từ xa.' },
      { day: 1, title: 'Nhạc cung đình', description: 'Thưởng thức nhã nhạc cung đình khi hoàng hôn buông.' },
    ],
  },
  {
    id: '5',
    slug: 'da-nang-marble-mountains',
    title: 'Ngũ Hành Sơn & Làng đá Non Nước — Nửa ngày khám phá',
    image: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=800&h=600&fit=crop',
    location: 'Đà Nẵng',
    region: 'da-nang',
    duration: '4 giờ',
    rating: 4.6,
    reviewCount: 156,
    price: 380000,
    category: 'nature',
    description: 'Khám phá núi Ngũ Hành Sơn với các hang động, chùa chiền cổ kính và tầm nhìn toàn cảnh Đà Nẵng.',
    highlights: ['Leo lên đỉnh Thủy Sơn', 'Khám phá hang Huyền Không', 'Tầm nhìn 360° thành phố', 'Tham quan làng đá Non Nước'],
    itinerary: [
      { day: 1, title: 'Ngũ Hành Sơn', description: 'Tham quan hang động, chùa Tam Thai, vọng Hải Đài.' },
      { day: 1, title: 'Làng đá', description: 'Ghé thăm làng nghề điêu khắc đá Non Nước.' },
    ],
  },
  {
    id: '6',
    slug: 'hue-countryside-cycling',
    title: 'Đạp xe làng quê Huế — Trải nghiệm đời sống địa phương',
    image: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=800&h=600&fit=crop',
    location: 'Huế',
    region: 'hue',
    duration: '5 giờ',
    rating: 4.8,
    reviewCount: 98,
    price: 420000,
    category: 'adventure',
    description: 'Đạp xe qua những làng quê yên bình ngoại thành Huế, gặp gỡ người dân địa phương, học làm hương và nón lá.',
    highlights: ['Đạp xe qua cánh đồng lúa', 'Thăm làng hương Thủy Xuân', 'Học làm nón lá', 'Giao lưu với nông dân địa phương'],
    itinerary: [
      { day: 1, title: 'Sáng: Khởi hành', description: 'Nhận xe đạp, đạp qua cầu Tràng Tiền ra ngoại ô.' },
      { day: 1, title: 'Giữa: Làng nghề', description: 'Thăm làng hương, làng nón lá, tìm hiểu nghề truyền thống.' },
      { day: 1, title: 'Trưa: Cơm nhà', description: 'Ăn trưa tại nhà dân, thưởng thức cơm Huế.' },
    ],
  },
  {
    id: '7',
    slug: 'da-nang-son-tra-peninsula',
    title: 'Bán đảo Sơn Trà — Ngắm Voọc & Cảnh biển',
    image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&h=600&fit=crop',
    location: 'Đà Nẵng',
    region: 'da-nang',
    duration: '4 giờ',
    rating: 4.5,
    reviewCount: 89,
    price: 490000,
    category: 'nature',
    description: 'Khám phá bán đảo Sơn Trà — nơi sinh sống của Voọc chà vá chân nâu, linh vật Đà Nẵng.',
    highlights: ['Ngắm Voọc chà vá chân nâu', 'Chùa Linh Ứng — Phật Bà 67m', 'Bãi biển hoang sơ', 'Sunrise/sunset tuyệt đẹp'],
    itinerary: [
      { day: 1, title: 'Sơn Trà', description: 'Di chuyển lên bán đảo, tìm kiếm voọc trong rừng.' },
      { day: 1, title: 'Chùa Linh Ứng', description: 'Tham quan chùa và chiêm ngưỡng tượng Phật Bà.' },
    ],
  },
  {
    id: '8',
    slug: 'hue-royal-cuisine-cooking-class',
    title: 'Lớp nấu ăn Hoàng Gia Huế — Bí quyết ẩm thực triều Nguyễn',
    image: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=800&h=600&fit=crop',
    location: 'Huế',
    region: 'hue',
    duration: '3.5 giờ',
    rating: 4.9,
    reviewCount: 134,
    price: 550000,
    badge: 'likely-to-sell-out',
    category: 'food',
    description: 'Học nấu các món ăn cung đình Huế từ đầu bếp chuyên nghiệp. Đi chợ, nấu ăn, thưởng thức thành quả.',
    highlights: ['Đi chợ Đông Ba mua nguyên liệu', 'Học 3-4 món cung đình'],
    itinerary: [
      { day: 1, title: 'Chợ Đông Ba', description: 'Mua nguyên liệu tươi cùng đầu bếp.' },
      { day: 1, title: 'Nấu ăn', description: 'Thực hành nấu các món cung đình.' },
      { day: 1, title: 'Thưởng thức', description: 'Ăn trưa với chính thành quả của bạn.' },
    ],
  },
  {
    id: '9',
    slug: 'da-nang-hai-van-pass-jeep',
    title: 'Đèo Hải Vân bằng Jeep — Hành trình Top Gear huyền thoại',
    image: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=800&h=600&fit=crop',
    location: 'Đà Nẵng → Huế',
    region: 'da-nang',
    duration: '6 giờ',
    rating: 4.8,
    reviewCount: 276,
    price: 750000,
    badge: 'bestseller',
    category: 'adventure',
    description: 'Chinh phục đèo Hải Vân bằng Jeep Army — con đèo được Top Gear bình chọn là một trong những cung đường đẹp nhất thế giới.',
    highlights: ['Jeep Army cổ điển', 'Đèo Hải Vân — Top Gear route', 'Dừng chân tại các viewpoint', 'Vịnh Lăng Cô tuyệt đẹp', 'Một chiều hoặc khứ hồi'],
    itinerary: [
      { day: 1, title: 'Khởi hành Đà Nẵng', description: 'Lên Jeep từ trung tâm Đà Nẵng, hướng về đèo Hải Vân.' },
      { day: 1, title: 'Đèo Hải Vân', description: 'Dừng tại đỉnh đèo, ngắm toàn cảnh biển và núi.' },
      { day: 1, title: 'Vịnh Lăng Cô', description: 'Ghé Lăng Cô, tắm biển hoặc ăn hải sản.' },
    ],
  },
  {
    id: '10',
    slug: 'hue-thien-mu-pagoda-boat',
    title: 'Chùa Thiên Mụ & Thuyền rồng sông Hương — Nửa ngày tâm linh',
    image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&h=600&fit=crop',
    location: 'Huế',
    region: 'hue',
    duration: '3 giờ',
    rating: 4.6,
    reviewCount: 112,
    price: 280000,
    category: 'culture',
    description: 'Xuôi dòng sông Hương trên thuyền rồng đến Chùa Thiên Mụ — biểu tượng tâm linh của cố đô Huế.',
    highlights: ['Thuyền rồng truyền thống', 'Chùa Thiên Mụ 400 tuổi', 'Tháp Phước Duyên 7 tầng'],
    itinerary: [
      { day: 1, title: 'Lên thuyền', description: 'Xuôi sông Hương từ bến Toà Khâm.' },
      { day: 1, title: 'Chùa Thiên Mụ', description: 'Tham quan chùa, chiêm ngưỡng tháp Phước Duyên.' },
    ],
  },
  {
    id: '11',
    slug: 'da-nang-my-khe-beach-sunrise',
    title: 'Yoga & Bình minh tại biển Mỹ Khê — Trải nghiệm wellness',
    image: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=800&h=600&fit=crop',
    location: 'Đà Nẵng',
    region: 'da-nang',
    duration: '2 giờ',
    rating: 4.7,
    reviewCount: 67,
    price: 250000,
    category: 'wellness',
    description: 'Đón bình minh trên bãi biển Mỹ Khê với buổi yoga nhẹ nhàng, thiền định và smoothie tươi.',
    highlights: ['Yoga trên bãi biển', 'Ngắm bình minh', 'Smoothie & trái cây tươi', 'Nhóm nhỏ tối đa 10 người'],
    itinerary: [
      { day: 1, title: '5:00 — Tập trung', description: 'Gặp nhau tại bãi biển Mỹ Khê.' },
      { day: 1, title: '5:15 — Yoga', description: '45 phút yoga với bình minh.' },
      { day: 1, title: '6:15 — Smoothie', description: 'Thưởng thức smoothie và thư giãn.' },
    ],
  },
  {
    id: '12',
    slug: 'hue-ao-dai-photography',
    title: 'Chụp ảnh Áo Dài tại Đại Nội — Trọn gói thuê & chụp hình',
    image: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=800&h=600&fit=crop',
    location: 'Huế',
    region: 'hue',
    duration: '3 giờ',
    rating: 4.8,
    reviewCount: 203,
    price: 680000,
    badge: 'likely-to-sell-out',
    category: 'photography',
    description: 'Mặc áo dài truyền thống, chụp ảnh chuyên nghiệp tại các địa điểm đẹp nhất Đại Nội Huế.',
    highlights: ['Thuê áo dài + phụ kiện', 'Nhiếp ảnh gia chuyên nghiệp', '30+ ảnh đã chỉnh sửa', 'Nhiều điểm chụp trong Đại Nội'],
    itinerary: [
      { day: 1, title: 'Chọn áo dài', description: 'Thử và chọn bộ áo dài phù hợp, trang điểm nhẹ.' },
      { day: 1, title: 'Chụp hình', description: 'Di chuyển qua các điểm chụp tại Đại Nội.' },
      { day: 1, title: 'Nhận ảnh', description: 'Ảnh chỉnh sửa gửi qua email trong 48h.' },
    ],
  },
];

// Helper: lấy tour theo region
export function getToursByRegion(region: string): Tour[] {
  return tours.filter((t) => t.region === region);
}

// Helper: lấy tour theo category
export function getToursByCategory(category: string): Tour[] {
  if (category === 'all') return tours;
  return tours.filter((t) => t.category === category);
}

// Helper: search
export function searchTours(query: string): Tour[] {
  const q = query.toLowerCase();
  return tours.filter(
    (t) =>
      t.title.toLowerCase().includes(q) ||
      t.location.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q),
  );
}

// Helper: get single tour
export function getTourBySlug(slug: string): Tour | undefined {
  return tours.find((t) => t.slug === slug);
}
