import { Link } from 'react-router-dom';

export interface DestinationCardProps {
  slug: string;
  name: string;
  image: string;
  tourCount: number;
}

export default function DestinationCard({ slug, name, image, tourCount }: DestinationCardProps) {
  return (
    <Link
      to={`/destinations/${slug}`}
      className="group relative overflow-hidden rounded-2xl card-hover"
    >
      <div className="aspect-[3/4] sm:aspect-[4/5]">
        <img
          src={image}
          alt={name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
      </div>

      {/* Text */}
      <div className="absolute bottom-0 left-0 right-0 p-4">
        <h3 className="text-lg font-bold text-white">{name}</h3>
        <p className="mt-0.5 text-sm text-white/80">{tourCount} hoạt động</p>
      </div>
    </Link>
  );
}
