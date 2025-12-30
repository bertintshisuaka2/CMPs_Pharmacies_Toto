interface PageBannerProps {
  imageSrc: string;
  alt: string;
}

export function PageBanner({ imageSrc, alt }: PageBannerProps) {
  return (
    <div className="w-full h-48 overflow-hidden rounded-lg shadow-md mb-6">
      <img
        src={imageSrc}
        alt={alt}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
