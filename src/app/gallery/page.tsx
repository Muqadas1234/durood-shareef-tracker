'use client';

import { useState, useEffect } from 'react';
import { Image as ImageIcon, XCircle, ChevronLeft, ChevronRight, X } from 'lucide-react';

interface GalleryImage {
  id: string;
  title: string;
  description: string;
  category: string;
  image_data: string;
  created_at: string;
}

export default function GalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [loading, setLoading] = useState(true);
  
  // Lightbox state
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    async function fetchGallery() {
      try {
        const res = await fetch('/api/gallery');
        const data = await res.json();
        if (data.success && data.data) {
          setImages(data.data);
          const uniqueCategories = Array.from(new Set(data.data.map((img: GalleryImage) => img.category))) as string[];
          setCategories(uniqueCategories);
        }
      } catch (err) {
        console.error('Failed to fetch gallery images', err);
      } finally {
        setLoading(false);
      }
    }
    fetchGallery();
  }, []);

  useEffect(() => {
    if (lightboxIndex !== null) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [lightboxIndex]);



  const filteredImages = activeCategory === 'All' 
    ? images 
    : images.filter(img => img.category === activeCategory);

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const showNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIndex !== null) {
      setLightboxIndex((lightboxIndex + 1) % filteredImages.length);
    }
  };

  const showPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIndex !== null) {
      setLightboxIndex((lightboxIndex - 1 + filteredImages.length) % filteredImages.length);
    }
  };

  return (
    <div className="flex flex-col">
      
      <main className="flex-1 py-6 md:py-10 px-4 md:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-black text-[#0a3a2f] mb-2">Photo Gallery</h1>
          <p className="text-base text-slate-600 max-w-2xl mx-auto">
            Explore moments and memories from our spiritual gatherings and events.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="w-12 h-12 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
          </div>
        ) : (
          <>
            {/* Category Filters */}
            {categories.length > 0 && (
              <div className="flex flex-wrap justify-center gap-3 mb-10">
                <button
                  onClick={() => setActiveCategory('All')}
                  className={`px-5 py-2.5 rounded-full font-bold text-sm transition-all duration-300 ${
                    activeCategory === 'All' 
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200 -translate-y-0.5' 
                      : 'bg-white text-emerald-800 border border-emerald-100 hover:bg-emerald-50 hover:border-emerald-200'
                  }`}
                >
                  All Photos
                </button>
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-5 py-2.5 rounded-full font-bold text-sm transition-all duration-300 capitalize ${
                      activeCategory === cat 
                        ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200 -translate-y-0.5' 
                        : 'bg-white text-emerald-800 border border-emerald-100 hover:bg-emerald-50 hover:border-emerald-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {/* Image Grid */}
            {filteredImages.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center shadow-xl shadow-gray-200/40 border border-emerald-50 max-w-2xl mx-auto mt-12">
                <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-400">
                  <ImageIcon className="w-12 h-12" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">No photos found</h3>
                <p className="text-gray-500">Check back later for new event photos.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {filteredImages.map((image, idx) => (
                  <div 
                    key={image.id} 
                    className="group relative bg-white rounded-xl overflow-hidden shadow-sm shadow-slate-200 border border-slate-100 transition-all hover:shadow-xl hover:shadow-emerald-900/10 aspect-square"
                  >
                    <img 
                      src={image.image_data} 
                      alt={image.title} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                    />
                    
                    {/* Title on Top Overlay */}
                    <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/80 to-transparent p-3 pt-2">
                      <h3 className="text-sm font-bold text-white leading-tight line-clamp-2">{image.title}</h3>
                    </div>

                    {/* Details Button Overlay */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                      <button 
                        onClick={() => openLightbox(idx)}
                        className="bg-emerald-600 text-white px-5 py-2 rounded-full font-bold text-xs hover:bg-emerald-500 hover:scale-105 transition-all shadow-lg"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <div 
          className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center transition-opacity"
          onClick={closeLightbox}
        >
          {/* Close Button */}
          <button 
            className="absolute top-6 right-6 text-white/60 hover:text-white bg-black/40 hover:bg-white/20 p-2 rounded-full transition-all z-10"
            onClick={closeLightbox}
          >
            <X className="w-8 h-8" />
          </button>

          {/* Navigation */}
          {filteredImages.length > 1 && (
            <>
              <button 
                className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 text-white/60 hover:text-white bg-black/40 hover:bg-white/20 p-3 rounded-full transition-all z-10"
                onClick={showPrev}
              >
                <ChevronLeft className="w-8 h-8" />
              </button>
              <button 
                className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 text-white/60 hover:text-white bg-black/40 hover:bg-white/20 p-3 rounded-full transition-all z-10"
                onClick={showNext}
              >
                <ChevronRight className="w-8 h-8" />
              </button>
            </>
          )}

          {/* Image Container */}
          <div 
            className="relative w-full h-full flex flex-col items-center justify-center p-4 md:p-12"
            onClick={e => e.stopPropagation()}
          >
            <div className="relative max-h-[85vh] w-full flex items-center justify-center">
              <img 
                src={filteredImages[lightboxIndex].image_data} 
                alt={filteredImages[lightboxIndex].title}
                className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl"
              />
            </div>
            
            <div className="absolute bottom-6 left-0 right-0 text-center px-4">
              <span className="inline-block bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded mb-2 shadow-md">
                {filteredImages[lightboxIndex].category}
              </span>
              <h3 className="text-xl font-bold text-white mb-1">{filteredImages[lightboxIndex].title}</h3>
              {filteredImages[lightboxIndex].description && (
                <p className="text-white/80 text-sm max-w-2xl mx-auto">{filteredImages[lightboxIndex].description}</p>
              )}
              <div className="mt-4 text-white/50 text-xs font-bold uppercase tracking-widest">
                {lightboxIndex + 1} / {filteredImages.length}
              </div>
            </div>
          </div>
        </div>
      )}


    </div>
  );
}
