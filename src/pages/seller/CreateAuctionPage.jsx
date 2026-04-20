import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function CreateAuctionPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({ 
    title: '', 
    description: '', 
    category: '', 
    startingPrice: '', 
    increment: '',
    startTime: '', 
    endTime: '' 
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState('');

  const validateForm = () => {
    setValidationError('');

    // Check all required fields
    if (!form.title.trim()) {
      setValidationError('Title is required');
      return false;
    }
    if (!form.description.trim()) {
      setValidationError('Description is required');
      return false;
    }
    if (!form.category.trim()) {
      setValidationError('Category is required');
      return false;
    }
    if (!form.startingPrice || form.startingPrice <= 0) {
      setValidationError('Starting price must be greater than 0');
      return false;
    }
    if (!form.increment || form.increment <= 0) {
      setValidationError('Increment must be greater than 0');
      return false;
    }
    if (!form.startTime) {
      setValidationError('Start time is required');
      return false;
    }
    if (!form.endTime) {
      setValidationError('End time is required');
      return false;
    }

    // Validate date format and logic
    const startDate = new Date(form.startTime);
    const endDate = new Date(form.endTime);

    if (isNaN(startDate.getTime())) {
      setValidationError('Invalid start time format');
      return false;
    }
    if (isNaN(endDate.getTime())) {
      setValidationError('Invalid end time format');
      return false;
    }

    if (endDate <= startDate) {
      setValidationError('End time must be greater than start time');
      return false;
    }

    if (!selectedFile) {
      setValidationError('Please upload at least one product image');
      return false;
    }

    if (!user || !user._id) {
      setValidationError('User not found. Please log in again.');
      return false;
    }

    return true;
  };

  // Cleanup blob URL on unmount
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    // Validate form
    if (!validateForm()) {
      toast.error(validationError);
      return;
    }

    const data = new FormData();
    
    // Add form fields
    data.append('title', form.title);
    data.append('description', form.description);
    data.append('category', form.category);
    data.append('basePrice', form.startingPrice);
    data.append('increment', form.increment);
    data.append('startTime', form.startTime);
    data.append('endTime', form.endTime);
    
    // Add image file
    if (selectedFile) {
      data.append('images', selectedFile); // ✅ Multer expects 'images' field
      console.log('📸 [FileInput] Appending image to FormData:', {
        fieldName: 'images',
        fileName: selectedFile.name,
        fileSize: (selectedFile.size / 1024).toFixed(2) + ' KB',
        fileType: selectedFile.type
      });
    }

    console.log('📡 [CreateAuctionPage] Submitting auction to /api/auctions endpoint');
    console.log('👤 [CreateAuctionPage] Authenticated user:', user?.name, '(ID:', user?._id, ')');

    try {
      setSubmitting(true);
      
      console.log('📋 [CreateAuctionPage] FormData contents:');
      for (let [key, value] of data.entries()) {
        if (value instanceof File) {
          console.log(`  ${key}: File(${value.name}, ${(value.size / 1024).toFixed(2)} KB)`);
        } else {
          console.log(`  ${key}: ${value}`);
        }
      }

      const response = await api.post('/auctions', data);
      
      console.log('✅ [CreateAuctionPage] Auction created:', response.data);
      console.log('🖼️ [CreateAuctionPage] Response images:', response.data?.auction?.images);
      toast.success(response.data?.message || 'Auction created successfully');
      navigate('/seller/my-auctions');
    } catch (error) {
      console.error('❌ [CreateAuctionPage] Error creating auction:', {
        status: error.response?.status,
        message: error.response?.data?.message,
        error: error.response?.data?.error,
        fullError: error.response?.data
      });
      
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create auction';
      
      if (errorMessage.includes('User not found') || error.response?.status === 401) {
        toast.error('Authentication failed. Please log in again.');
        console.log('🔐 [CreateAuctionPage] Redirecting to login');
        navigate('/login');
      } else if (error.response?.status === 403) {
        toast.error('Only sellers can create auctions');
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <h1 className="hero-title" style={{ fontSize: '2.4rem' }}>Initialize New Listing</h1>
      <p className="hero-sub" style={{ marginBottom: '16px' }}>Curate your asset for the global stage.</p>

      <form className="form" onSubmit={submit}>
        {validationError && (
          <div style={{ 
            padding: '12px 16px', 
            marginBottom: '16px', 
            backgroundColor: '#fee2e2', 
            border: '1px solid #fca5a5',
            borderRadius: '8px',
            color: '#dc2626',
            fontSize: '0.95rem'
          }}>
            {validationError}
          </div>
        )}
        <div className="create-grid">
          <div style={{ display: 'grid', gap: '14px' }}>
            <section className="section-card">
              <h3>Asset Identity</h3>
              <div style={{ display: 'grid', gap: '10px' }}>
                <input required placeholder="Item title" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
                <textarea required placeholder="Provenance and description" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
                <input required placeholder="Category" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} />
              </div>
            </section>

            <section className="section-card">
              <h3>Valuation Strategy</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <input 
                  required 
                  type="number" 
                  min="1" 
                  step="0.01"
                  placeholder="Starting price (INR)" 
                  value={form.startingPrice} 
                  onChange={(e) => setForm((p) => ({ ...p, startingPrice: e.target.value }))} 
                />
                <input 
                  required 
                  type="number" 
                  min="1" 
                  step="0.01"
                  placeholder="Bid increment (INR)" 
                  value={form.increment}
                  onChange={(e) => setForm((p) => ({ ...p, increment: e.target.value }))}
                />
              </div>
            </section>
          </div>

          <div style={{ display: 'grid', gap: '14px' }}>
            <section className="section-card">
              <h3>Gallery Showcase</h3>
              <label className="upload-box">
                <span className="material-symbols-outlined" style={{ fontSize: '2rem', display: 'block', marginBottom: '8px' }}>add_photo_alternate</span>
                Upload product image (JPG, PNG, WebP)
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file && file instanceof File) {
                      // Log file details
                      console.log('📸 [FileInput] File selected:', {
                        name: file.name,
                        size: `${(file.size / 1024).toFixed(2)} KB`,
                        type: file.type,
                        lastModified: new Date(file.lastModified).toLocaleString()
                      });
                      
                      // Revoke previous preview URL if exists
                      if (imagePreview) {
                        console.log('🔄 [FileInput] Revoking previous preview URL');
                        URL.revokeObjectURL(imagePreview);
                      }
                      
                      // Create new preview
                      const preview = URL.createObjectURL(file);
                      console.log('✅ [FileInput] Preview blob URL created:', preview.substring(0, 50) + '...');
                      
                      setSelectedFile(file);
                      setImagePreview(preview);
                    } else {
                      console.warn('⚠️ [FileInput] Invalid file selected or no file');
                    }
                  }}
                />
              </label>
              <p className="helper" style={{ marginTop: '8px' }}>
                {selectedFile ? `✓ ${selectedFile.name}` : 'No file selected'}
              </p>
              
              {imagePreview && (
                <div style={{ marginTop: '12px' }}>
                  <img
                    src={imagePreview}
                    alt="Preview"
                    style={{ 
                      width: '100%', 
                      maxWidth: '200px',
                      height: 'auto', 
                      maxHeight: '200px',
                      objectFit: 'cover', 
                      borderRadius: '8px', 
                      border: '2px solid #10b981'
                    }}
                    onLoad={() => {
                      console.log('✅ [ImagePreview] Image preview loaded successfully');
                    }}
                    onError={(e) => {
                      console.error('❌ [ImagePreview] Image preview failed to load:', {
                        src: e.target.src.substring(0, 50) + '...',
                        error: e.error
                      });
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(imagePreview);
                      setSelectedFile(null);
                      setImagePreview('');
                    }}
                    style={{
                      marginTop: '8px',
                      padding: '6px 12px',
                      backgroundColor: '#ef4444',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '0.85rem'
                    }}
                  >
                    Remove Image
                  </button>
                </div>
              )}
            </section>

            <section className="section-card">
              <h3>Execution Window</h3>
              <div style={{ display: 'grid', gap: '10px' }}>
                <label className="helper">Start time</label>
                <input required type="datetime-local" value={form.startTime} onChange={(e) => setForm((p) => ({ ...p, startTime: e.target.value }))} />
                <label className="helper">End time</label>
                <input required type="datetime-local" value={form.endTime} onChange={(e) => setForm((p) => ({ ...p, endTime: e.target.value }))} />
              </div>
            </section>

            <button
              className="primary-btn"
              style={{ padding: '14px 18px', fontSize: '1rem' }}
              disabled={submitting}
            >
              {submitting ? 'Publishing...' : 'Finalize and Publish Listing'}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}