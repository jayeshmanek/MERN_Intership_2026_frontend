import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { getPrimaryImageSrc, handleImageError } from '../../utils/image';

export default function EditAuctionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', category: '', basePrice: '', startTime: '', endTime: '' });
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const previewUrls = useMemo(() => newImages.map((file) => URL.createObjectURL(file)), [newImages]);

  useEffect(() => () => previewUrls.forEach((url) => URL.revokeObjectURL(url)), [previewUrls]);

  useEffect(() => {
    api.get(`/auctions/${id}`).then((res) => {
      const a = res.data.auction;
      setForm({
        title: a.title,
        description: a.description,
        category: a.category,
        basePrice: a.basePrice,
        startTime: new Date(a.startTime).toISOString().slice(0, 16),
        endTime: new Date(a.endTime).toISOString().slice(0, 16)
      });
      setExistingImages(a.images || []);
      setNewImages([]);
    });
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    if (!existingImages.length && !newImages.length) {
      toast.error('Please keep or upload at least one product image');
      return;
    }

    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    existingImages.forEach((img) => data.append('images', img));
    newImages.forEach((file) => data.append('images', file));

    try {
      await api.patch(`/auctions/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Auction updated');
      navigate('/seller/my-auctions');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  const removeExistingImage = (index) => {
    setExistingImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const removeNewImage = (index) => {
    setNewImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  return (
    <form className="form" onSubmit={submit}>
      <h2>Edit Auction</h2>
      <input required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
      <textarea required value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
      <input required value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} />
      <input required type="number" min="1" value={form.basePrice} onChange={(e) => setForm((p) => ({ ...p, basePrice: e.target.value }))} />
      <input required type="datetime-local" value={form.startTime} onChange={(e) => setForm((p) => ({ ...p, startTime: e.target.value }))} />
      <input required type="datetime-local" value={form.endTime} onChange={(e) => setForm((p) => ({ ...p, endTime: e.target.value }))} />
      <div className="section-card" style={{ marginTop: '12px' }}>
        <h3 style={{ marginBottom: '10px' }}>Product Images</h3>
        {existingImages.length === 0 && newImages.length === 0 && <p className="muted">No product image available.</p>}
        {existingImages.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '10px' }}>
            {existingImages.map((img, index) => (
              <div key={`${img}-${index}`} style={{ border: '1px solid rgba(196,198,208,.35)', borderRadius: '10px', padding: '8px' }}>
                <img
                  src={getPrimaryImageSrc([img])}
                  alt={`Existing ${index + 1}`}
                  data-image-index="0"
                  onError={(e) => handleImageError(e, [img])}
                  style={{ width: '100%', height: '90px', objectFit: 'cover', borderRadius: '8px' }}
                />
                <button
                  type="button"
                  className="danger-btn"
                  style={{ width: '100%', marginTop: '8px' }}
                  onClick={() => removeExistingImage(index)}
                >
                  Remove Existing
                </button>
              </div>
            ))}
          </div>
        )}
        <label className="upload-box" style={{ marginTop: '12px' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '2rem', display: 'block', marginBottom: '8px' }}>add_photo_alternate</span>
          Upload new images
          <input
            type="file"
            accept="image/*"
            multiple
            style={{ display: 'none' }}
            onChange={(e) => {
              const files = Array.from(e.target.files || []);
              if (!files.length) return;
              setNewImages((prev) => [...prev, ...files]);
              e.target.value = '';
            }}
          />
        </label>
        {newImages.length > 0 && (
          <>
            <p className="helper" style={{ marginTop: '8px' }}>{`${newImages.length} new file(s) selected`}</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '10px', marginTop: '8px' }}>
              {previewUrls.map((previewUrl, index) => (
                <div key={`${previewUrl}-${index}`} style={{ border: '1px solid rgba(196,198,208,.35)', borderRadius: '10px', padding: '8px' }}>
                  <img
                    src={getPrimaryImageSrc([previewUrl])}
                    alt={`New ${index + 1}`}
                    data-image-index="0"
                    onError={(event) => handleImageError(event, [previewUrl])}
                    style={{ width: '100%', height: '90px', objectFit: 'cover', borderRadius: '8px' }}
                  />
                  <button
                    type="button"
                    className="danger-btn"
                    style={{ width: '100%', marginTop: '8px' }}
                    onClick={() => removeNewImage(index)}
                  >
                    Remove New
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      <button className="primary-btn">Save Changes</button>
    </form>
  );
}