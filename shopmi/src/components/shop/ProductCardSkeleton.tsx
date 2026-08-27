import React from 'react';

const ProductCardSkeleton: React.FC = () => {
  return (
    <div className="flex flex-col animate-pulse">
      {/* Image placeholder (about:blank: aspect-[3/4], bg-placeholder, cantos retos) */}
      <div className="aspect-[3/4] w-full bg-placeholder" />

      {/* Meta placeholder — title with price stacked below, matching ProductCard */}
      <div className="flex flex-col pt-[5px]">
        <div className="h-3 w-2/3 bg-neutral-200" />
        <div className="mt-1.5 h-3 w-14 bg-neutral-200" />
        <div className="mt-1.5 flex items-center gap-1.5">
          <div className="h-4 w-4 rounded-full bg-neutral-200" />
          <div className="h-4 w-4 rounded-full bg-neutral-200" />
        </div>
      </div>
    </div>
  );
};

export default ProductCardSkeleton;
