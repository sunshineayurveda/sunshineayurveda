import React, { useState } from 'react';
import { Check, Eye, EyeOff, Plus, Trash2, Upload, X } from 'lucide-react';
import type {
  AppointmentRecord,
  ClinicConfig,
  GalleryPhoto,
  Lang,
  PatientReview,
} from '../types';
import { format12Hour, getModeLabel } from '../utils/clinicHelpers';

interface ClinicStudioModalProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  config: ClinicConfig;
  onUpdateConfig: (next: ClinicConfig) => void;
  reviews: PatientReview[];
  onToggleReviewApproval: (id: string) => void;
  onDeleteReview: (id: string) => void;
  appointments: AppointmentRecord[];
  onUpdateAppointmentStatus: (id: string, status: AppointmentRecord['status']) => void;
  gallery: GalleryPhoto[];
  onAddGalleryPhoto: (photo: GalleryPhoto) => void;
  onDeleteGalleryPhoto: (id: string) => void;
}

export const ClinicStudioModal: React.FC<ClinicStudioModalProps> = ({
  open,
  onClose,
  lang,
  config,
  onUpdateConfig,
  reviews,
  onToggleReviewApproval,
  onDeleteReview,
  appointments,
  onUpdateAppointmentStatus,
  gallery,
  onAddGalleryPhoto,
  onDeleteGalleryPhoto,
}) => {
  const [tab, setTab] = useState<'bookings' | 'reviews' | 'gallery' | 'settings'>('bookings');
  const [fee, setFee] = useState(String(config.fee));
  const [bannerOn, setBannerOn] = useState(config.announcementEnabled);
  const [bannerGu, setBannerGu] = useState(config.announcement.gu);
  const [bannerEn, setBannerEn] = useState(config.announcement.en);
  const [savedNotice, setSavedNotice] = useState('');

  const [photoTitle, setPhotoTitle] = useState('');
  const [photoCaption, setPhotoCaption] = useState('');

  if (!open) return null;

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.size > 4 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onAddGalleryPhoto({
          id: `gal-${Date.now()}`,
          title: photoTitle.trim() || 'Clinic Photo',
          caption: photoCaption.trim() || 'Sunshine Ayurveda Clinic, Surat',
          src: reader.result,
          addedAt: Date.now(),
        });
        setPhotoTitle('');
        setPhotoCaption('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const numericFee = Math.max(0, Number(fee) || config.fee);
    onUpdateConfig({
      ...config,
      fee: numericFee,
      announcementEnabled: bannerOn,
      announcement: {
        ...config.announcement,
        gu: bannerGu,
        en: bannerEn,
      },
    });
    setSavedNotice(lang === 'en' ? 'Settings saved locally.' : 'ફેરફાર સાચવ્યા છે.');
    window.setTimeout(() => setSavedNotice(''), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="modal-enter flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-[#fffcf6] text-[#143f34]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#e5dac2] bg-[#103e32] px-6 py-4 text-white">
          <div>
            <h2 className="font-display text-xl font-bold">
              {lang === 'en'
                ? 'Clinic Management Studio'
                : lang === 'hi'
                  ? 'क्लिनिक प्रबंधन पैनल'
                  : 'ક્લિનિક સંચાલન'}
            </h2>
            <p className="text-xs text-[#ffedc8]">
              {lang === 'en'
                ? 'Local browser workspace · Changes save automatically'
                : 'બ્રાઉઝરમાં સ્થાનિક રીતે સાચવવામાં આવે છે'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex max-w-full items-center gap-1 overflow-x-auto border-b border-[#e5dac2] bg-[#f4efe2] px-3 py-2 sm:px-4">
          {([
            { id: 'bookings', label: `Bookings (${appointments.length})` },
            { id: 'reviews', label: `Reviews (${reviews.length})` },
            { id: 'gallery', label: `Gallery (${gallery.length})` },
            { id: 'settings', label: 'Site Settings' },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors sm:px-4 sm:text-sm ${
                tab === item.id
                  ? 'bg-white text-[#103e32] shadow-xs'
                  : 'text-[#4c6256] hover:text-[#103e32]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {tab === 'bookings' && (
            <div className="space-y-3">
              {appointments.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#5a7165]">
                  No appointments recorded in this browser yet.
                </p>
              ) : (
                appointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[#e5dac2] bg-white p-4 sm:flex-row sm:items-center"
                  >
                    <div className="text-sm">
                      <p className="font-bold text-[#143f34] tabular-nums">
                        {apt.refCode} · {apt.name} ({apt.phone})
                      </p>
                      <p className="mt-0.5 text-xs text-[#4f675b] tabular-nums">
                        {apt.date} · {format12Hour(apt.slot)} · {getModeLabel(apt.mode, lang)}
                        {apt.topic ? ` · ${apt.topic}` : ''}
                      </p>
                    </div>
                    <select
                      value={apt.status}
                      onChange={(e) =>
                        onUpdateAppointmentStatus(
                          apt.id,
                          e.target.value as AppointmentRecord['status']
                        )
                      }
                      aria-label={`Status for ${apt.refCode}`}
                      className="min-h-[38px] rounded-lg border border-[#c9d4cb] bg-[#fbfdf9] px-3 text-xs font-semibold text-[#143f34]"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'reviews' && (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-[#e5dac2] bg-white p-4 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#143f34]">
                      {r.author} · {'★'.repeat(r.stars)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleReviewApproval(r.id)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#cfc6b2] px-3 text-xs font-semibold hover:bg-[#f4efe2]"
                      >
                        {r.approved ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" /> Hide
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" /> Publish
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteReview(r.id)}
                        aria-label="Delete review"
                        className="inline-flex min-h-[34px] items-center rounded-lg border border-[#e5c2b9] px-2.5 text-xs text-[#8f2d14] hover:bg-[#fbece7]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-[#435b50]">{r.body}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'gallery' && (
            <div className="space-y-5">
              <div className="rounded-xl border border-[#e5dac2] bg-[#f8f3e5] p-4">
                <p className="flex items-center gap-1.5 text-sm font-bold text-[#143f34]">
                  <Plus className="h-4 w-4" /> Add Clinic Photo
                </p>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={photoTitle}
                    onChange={(e) => setPhotoTitle(e.target.value)}
                    placeholder="Photo title"
                    className="min-h-[40px] rounded-lg border border-[#cfc6b2] bg-white px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={photoCaption}
                    onChange={(e) => setPhotoCaption(e.target.value)}
                    placeholder="Short caption"
                    className="min-h-[40px] rounded-lg border border-[#cfc6b2] bg-white px-3 text-sm"
                  />
                </div>
                <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#155340] px-4 py-2 text-xs font-semibold text-white hover:bg-[#103e32]">
                  <Upload className="h-3.5 w-3.5" />
                  Select Image File (Max 4 MB)
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleGalleryUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {gallery.map((g) => (
                  <div
                    key={g.id}
                    className="overflow-hidden rounded-xl border border-[#e5dac2] bg-white p-2"
                  >
                    <img
                      src={g.src}
                      alt={g.title}
                      className="aspect-[4/3] w-full rounded-lg object-cover"
                    />
                    <p className="mt-1.5 truncate text-xs font-semibold">{g.title}</p>
                    <button
                      type="button"
                      onClick={() => onDeleteGalleryPhoto(g.id)}
                      className="mt-1 text-xs font-medium text-[#8f2d14] hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="space-y-4">
              <label className="block text-sm font-medium text-[#143f34]">
                Consultation Fee (₹)
                <input
                  type="number"
                  min={0}
                  value={fee}
                  onChange={(e) => setFee(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-40 rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm tabular-nums"
                />
              </label>

              <label className="flex items-center gap-2.5 text-sm font-medium text-[#143f34]">
                <input
                  type="checkbox"
                  checked={bannerOn}
                  onChange={(e) => setBannerOn(e.target.checked)}
                  className="h-4 w-4 accent-[#155340]"
                />
                Show top announcement banner
              </label>

              <label className="block text-sm font-medium text-[#143f34]">
                Announcement (Gujarati)
                <input
                  type="text"
                  value={bannerGu}
                  onChange={(e) => setBannerGu(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm"
                />
              </label>

              <label className="block text-sm font-medium text-[#143f34]">
                Announcement (English)
                <input
                  type="text"
                  value={bannerEn}
                  onChange={(e) => setBannerEn(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm"
                />
              </label>

              <div className="flex items-center gap-4">
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#155340] px-5 text-sm font-semibold text-white hover:bg-[#103e32]"
                >
                  <Check className="h-4 w-4" /> Save Changes
                </button>
                {savedNotice && (
                  <span className="text-sm font-medium text-[#155340]">{savedNotice}</span>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
