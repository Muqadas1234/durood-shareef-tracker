'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Image as ImageIcon, Plus, Trash2, XCircle, ChevronLeft } from 'lucide-react';

interface GalleryImage {
  id: string;
  title: string;
  description: string;
  category: string;
  image_data: string;
  created_at: string;
}

export default function AdminGalleryPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [images, setImages] = useState<GalleryImage[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '', description: '', category: '', image_data: ''
  });

  const fetchImages = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/gallery');
      const data = await res.json();
      if (data.success) {
        setImages(data.data);
        const uniqueCategories = Array.from(new Set(data.data.map((img: GalleryImage) => img.category))) as string[];
        setCategories(uniqueCategories);
      } else {
        setError(data.error);
      }
    } catch {
      setError('Failed to fetch gallery images');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (!user || !user.isAdmin) {
        router.push('/');
      } else {
        fetchImages();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading, router]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('Image must be less than 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image_data: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch('/api/admin/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(data.message);
        setIsFormOpen(false);
        setFormData({ title: '', description: '', category: '', image_data: '' });
        fetchImages();
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Failed to upload image');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this image?')) return;
    try {
      const res = await fetch(`/api/admin/gallery?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setSuccess(data.message);
        fetchImages();
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Failed to delete image');
    }
  };

  if (authLoading || !user || !user.isAdmin) return null;

  const filteredImages = activeCategory === 'All'
    ? images
    : images.filter(img => img.category === activeCategory);

  return (
    <div className="min-h-screen bg-[#fdfaf4] font-sans">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-800 mb-2">
              <Link href="/admin" className="hover:text-emerald-600 transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </Link>
              <h1 className="text-3xl font-black">Gallery Management</h1>
            </div>
            <p className="text-emerald-700/70 ml-7">Upload and organize images by category</p>
          </div>
          
          <button 
            onClick={() => setIsFormOpen(true)}
            className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-emerald-200 hover:bg-emerald-700 hover:shadow-xl transition-all hover:-translate-y-0.5 active:translate-y-0"
          >
            <Plus className="w-5 h-5" />
            Upload Image
          </button>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 flex items-center justify-between">
            <span className="font-semibold">{error}</span>
            <button onClick={() => setError(null)}><XCircle className="w-5 h-5 opacity-50 hover:opacity-100" /></button>
          </div>
        )}
        {success && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-700 flex items-center justify-between">
            <span className="font-semibold">{success}</span>
            <button onClick={() => setSuccess(null)}><XCircle className="w-5 h-5 opacity-50 hover:opacity-100" /></button>
          </div>
        )}

        {/* Category Filters */}
        {!loading && categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-8">
            <button
              onClick={() => setActiveCategory('All')}
              className={`px-4 py-2 rounded-lg font-bold text-sm transition-all duration-300 ${
                activeCategory === 'All' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'bg-white text-emerald-800 border border-emerald-100 hover:bg-emerald-50'
              }`}
            >
              All Photos
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-lg font-bold text-sm transition-all duration-300 capitalize ${
                  activeCategory === cat 
                    ? 'bg-emerald-600 text-white shadow-md' 
                    : 'bg-white text-emerald-800 border border-emerald-100 hover:bg-emerald-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Upload Form Modal */}
        {isFormOpen && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="p-6 md:p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-black text-emerald-900">Upload New Image</h2>
                  <button onClick={() => setIsFormOpen(false)} className="p-2 text-gray-400 hover:text-red-500 transition-colors bg-gray-50 rounded-full hover:bg-red-50">
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Image Title *</label>
                      <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all font-medium"
                        placeholder="e.g. Annual Gathering" />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Category *</label>
                      <input required type="text" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all font-medium"
                        placeholder="e.g. Sehwan Events" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Description (Optional)</label>
                    <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all font-medium h-16 resize-none"
                      placeholder="Add any extra details..." />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Image Upload * (Max 2MB)</label>
                    <div className="relative group">
                      <input type="file" accept="image/*" onChange={handleImageUpload} required={!formData.image_data} className="hidden" id="image-upload" />
                      <label htmlFor="image-upload" className="flex flex-col items-center justify-center w-full h-28 bg-gray-50 border-2 border-dashed border-gray-300 rounded-2xl cursor-pointer hover:bg-gray-100 hover:border-emerald-400 transition-all overflow-hidden group">
                        {formData.image_data ? (
                          <img src={formData.image_data} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <div className="flex flex-col items-center text-gray-400 group-hover:text-emerald-500 transition-colors">
                            <ImageIcon className="w-8 h-8 mb-1" />
                            <span className="font-semibold text-sm">Click to browse image</span>
                          </div>
                        )}
                      </label>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button type="submit" className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold text-lg hover:bg-emerald-700 shadow-md shadow-emerald-200 hover:shadow-lg transition-all">
                      Upload Image
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Gallery Listing */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="w-10 h-10 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
          </div>
        ) : filteredImages.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-xl shadow-gray-200/40 border border-emerald-50 max-w-2xl mx-auto mt-12">
            <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-400">
              <ImageIcon className="w-12 h-12" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No images found</h3>
            <p className="text-gray-500 mb-8">No images match this category.</p>
            <button onClick={() => setIsFormOpen(true)} className="inline-flex items-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200">
              <Plus className="w-5 h-5" /> Upload Image
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {filteredImages.map(image => (
              <div key={image.id} className="bg-white rounded-xl overflow-hidden shadow-sm shadow-slate-200 border border-emerald-50 group relative aspect-square">
                {image.image_data ? (
                  <img src={image.image_data} alt={image.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-300"><ImageIcon className="w-8 h-8" /></div>
                )}
                
                {/* Overlay Details */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
                  <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider mb-0.5">{image.category}</span>
                  <h3 className="text-sm font-bold text-white leading-tight line-clamp-2">{image.title}</h3>
                </div>

                {/* Delete Button */}
                <button 
                  onClick={() => handleDelete(image.id)} 
                  className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm p-1.5 rounded-full text-red-500 hover:bg-red-500 hover:text-white transition-colors opacity-0 group-hover:opacity-100 shadow-lg"
                  title="Delete Image"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
