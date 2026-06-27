'use client';

import { useState, useEffect } from 'react';
import { Image as ImageIcon, XCircle, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

interface GalleryImage {
  id: string;
  title: string;
  description: string;
  category: string;
  image_data: string;
  created_at: string;
}

export default function GalleryPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [images, setImages] = useState<GalleryImage[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [loading, setLoading] = useState(true);
  
  // Protect route
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);
  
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
      
      <main className="flex-1 pt-4 pb-6 md:pt-6 md:pb-8 px-4 md:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center mb-6">
          <h1 className="text-2xl md:text-3xl font-black text-[#0a3a2f] mb-2">Photo Gallery</h1>
          <p className="text-sm md:text-base text-slate-600 max-w-2xl mx-auto">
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

                    {/* Details Button - Bottom Right */}
                    <div className="absolute bottom-2 right-2">
                      <button 
                        onClick={(e) => { e.stopPropagation(); openLightbox(idx); }}
                        className="bg-emerald-600/90 backdrop-blur-md text-white px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase tracking-wider shadow-lg hover:bg-emerald-500 transition-colors"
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
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 md:p-8 transition-opacity"
          onClick={closeLightbox}
        >
          {/* Main Modal Container */}
          <div 
            className="relative w-full max-w-6xl bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]"
            onClick={e => e.stopPropagation()}
          >
            {/* Close Button */}
            <button 
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 p-2 rounded-full transition-all z-20 shadow-sm"
              onClick={closeLightbox}
            >
              <X className="w-6 h-6" />
            </button>

            {/* Image Column */}
            <div className="w-full md:w-3/5 bg-[#f8f9fa] relative flex items-center justify-center min-h-[40vh] md:min-h-0 border-r border-gray-100">
              <img 
                src={filteredImages[lightboxIndex].image_data} 
                alt={filteredImages[lightboxIndex].title}
                className="w-full h-full object-contain max-h-[50vh] md:max-h-[90vh]"
              />
              
              {/* Navigation inside image column */}
              {filteredImages.length > 1 && (
                <>
                  <button 
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-800 bg-white/90 backdrop-blur-sm hover:bg-white p-3 rounded-full shadow-lg transition-all hover:scale-105"
                    onClick={showPrev}
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button 
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-800 bg-white/90 backdrop-blur-sm hover:bg-white p-3 rounded-full shadow-lg transition-all hover:scale-105"
                    onClick={showNext}
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}
            </div>

            {/* Details Column */}
            <div className="w-full md:w-2/5 p-8 md:p-12 flex flex-col overflow-y-auto bg-white">
              <span className="inline-block self-start bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg mb-4 shadow-sm">
                {filteredImages[lightboxIndex].category}
              </span>
              
              <h2 className="text-3xl font-black text-[#0a3a2f] mb-4 leading-tight">
                {filteredImages[lightboxIndex].title}
              </h2>
              
              {filteredImages[lightboxIndex].description ? (
                <p className="text-slate-600 text-base leading-relaxed mb-8">
                  {filteredImages[lightboxIndex].description}
                </p>
              ) : (
                <p className="text-slate-400 italic text-sm mb-8">No description provided for this image.</p>
              )}
              
              <div className="mt-auto pt-8 border-t border-slate-100 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">
                  Photo {lightboxIndex + 1} of {filteredImages.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}


    </div>
  );
}
