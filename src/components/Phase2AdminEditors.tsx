import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  Eye,
  EyeOff,
  History,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { INITIAL_GALLERY } from '../data/clinicData';
import {
  cloneDefaultFaqs,
  cloneDefaultGallerySettings,
  cloneDefaultTeamContent,
  compressPhotoWithStats,
  resolveDoctorPhoto,
  sanitizeFaqs,
  sanitizeGallerySettings,
  sanitizeTeamContent,
} from '../data/defaultDirectoryData';
import { formatSavingsLabel } from '../utils/mediaCompressor';
import type {
  DoctorProfile,
  FaqItem,
  GalleryPhoto,
  GallerySettings,
  Lang,
  TeamContent,
} from '../types';
import {
  deleteGalleryItemAdmin,
  fetchFaqsBackup,
  fetchGallerySettingsBackup,
  fetchTeamBackup,
  resetFaqsToDefaultAdmin,
  resetGallerySettingsToDefaultAdmin,
  resetTeamToDefaultAdmin,
  saveFaqsAdmin,
  saveFaqsBackupAdmin,
  saveGalleryItemAdmin,
  saveGallerySettingsAdmin,
  saveGallerySettingsBackupAdmin,
  saveTeamBackupAdmin,
  saveTeamContentAdmin,
} from '../utils/clinicFirestore';

// ============================================================
// SHARED SAFE BACKUP & DEFAULT RESTORE BAR
// ============================================================
interface SafeSnapshotBarProps {
  title: string;
  hasCustomOverride: boolean;
  hasBackup: boolean;
  saving: boolean;
  statusMsg: string;
  errorMsg: string;
  onSaveBackup: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onRestoreBackup: () => void;
  onResetDefaultAll: () => void;
}

export const SafeSnapshotBar: React.FC<SafeSnapshotBarProps> = ({
  title,
  hasCustomOverride,
  hasBackup,
  saving,
  statusMsg,
  errorMsg,
  onSaveBackup,
  onExportJson,
  onImportJson,
  onRestoreBackup,
  onResetDefaultAll,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="rounded-2xl border border-[#c7dec9] bg-[#f1faf3] p-4 sm:p-5">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h3 className="font-display text-lg font-bold text-[#143f34]">{title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-[#355348]">
            Original default data stays separate and untouched. Currently live:{' '}
            <strong className="text-[#103e32]">
              {hasCustomOverride ? 'Custom Edited Data' : 'Original Default Data'}
            </strong>
            .
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={saving}
            onClick={onSaveBackup}
            className="inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#155340] bg-white px-3 text-xs font-semibold text-[#155340] hover:bg-[#e7f4ea] disabled:opacity-60"
          >
            <History className="h-3.5 w-3.5" aria-hidden="true" /> Save Backup
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#cfc6b2] bg-white px-3 text-xs font-semibold text-[#143f34] hover:bg-[#f4efe2]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download JSON
          </button>
          <label className="inline-flex min-h-[36px] whitespace-nowrap cursor-pointer items-center gap-1.5 rounded-lg border border-[#cfc6b2] bg-white px-3 text-xs font-semibold text-[#143f34] hover:bg-[#f4efe2]">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" /> Import JSON
            <input
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportJson(file);
                e.target.value = '';
              }}
            />
          </label>
          {hasBackup && (
            <button
              type="button"
              disabled={saving}
              onClick={onRestoreBackup}
              className="inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#a95512] bg-white px-3 text-xs font-semibold text-[#8c440e] hover:bg-[#fdf5ec] disabled:opacity-60"
            >
              <History className="h-3.5 w-3.5" aria-hidden="true" /> Restore Backup
            </button>
          )}
          {!confirmReset && (
            <button
              type="button"
              disabled={saving}
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#e3c8c2] bg-white px-3 text-xs font-semibold text-[#8f2d14] hover:bg-[#fbece7] disabled:opacity-60"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Restore Original Default
            </button>
          )}
        </div>
      </div>

      {confirmReset && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#d6ead9] pt-3">
          <span className="text-xs font-semibold text-[#8f2d14]">
            Auto-backup current data &amp; restore original defaults?
          </span>
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              setConfirmReset(false);
              onResetDefaultAll();
            }}
            className="inline-flex min-h-[36px] items-center rounded-lg bg-[#8f2d14] px-3 text-xs font-semibold text-white hover:bg-[#70220e] disabled:opacity-60"
          >
            Yes, Restore Default
          </button>
          <button
            type="button"
            onClick={() => setConfirmReset(false)}
            className="inline-flex min-h-[36px] items-center rounded-lg border border-[#cfc6b2] bg-white px-3 text-xs font-semibold text-[#4f675b]"
          >
            Cancel
          </button>
        </div>
      )}

      {statusMsg && (
        <p role="status" className="mt-2.5 text-xs font-semibold text-[#155340]">
          {statusMsg}
        </p>
      )}
      {errorMsg && (
        <p role="alert" className="mt-2.5 text-xs font-semibold text-[#8f2d14]">
          {errorMsg}
        </p>
      )}
    </div>
  );
};

function downloadJsonFile(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ============================================================
// 1. DOCTORS & FOUNDERS EDITOR
// ============================================================
interface DoctorsAdminEditorProps {
  teamContent: TeamContent;
  hasCustomOverride: boolean;
  onTeamSaved: (next: TeamContent, hasOverride: boolean) => void;
}

export const DoctorsAdminEditor: React.FC<DoctorsAdminEditorProps> = ({
  teamContent,
  hasCustomOverride,
  onTeamSaved,
}) => {
  const [draft, setDraft] = useState<TeamContent>(() => sanitizeTeamContent(teamContent, false));
  const [editLang, setEditLang] = useState<Lang>('gu');
  const [hasBackup, setHasBackup] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setDraft(sanitizeTeamContent(teamContent, false));
  }, [teamContent]);

  useEffect(() => {
    let active = true;
    fetchTeamBackup().then((bak) => {
      if (active) setHasBackup(Boolean(bak));
    });
    return () => {
      active = false;
    };
  }, []);

  const updateDoctor = (idx: number, patch: Partial<DoctorProfile>) => {
    setDraft((prev) => ({
      ...prev,
      doctors: prev.doctors.map((d, i) => (i === idx ? { ...d, ...patch } : d)),
    }));
  };

  const updateDoctorLoc = (
    idx: number,
    field: 'name' | 'specialty' | 'experience' | 'languages' | 'bio',
    value: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      doctors: prev.doctors.map((d, i) =>
        i === idx ? { ...d, [field]: { ...d[field], [editLang]: value } } : d
      ),
    }));
  };

  const moveDoctor = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= draft.doctors.length) return;
    setDraft((prev) => {
      const copy = [...prev.doctors];
      const tmp = copy[idx];
      copy[idx] = copy[nextIdx];
      copy[nextIdx] = tmp;
      return { ...prev, doctors: copy };
    });
  };

  const addDoctor = () => {
    if (draft.doctors.length >= 12) return;
    const id = `doc_${Date.now()}`;
    const nextDoc: DoctorProfile = {
      id,
      displayName: 'Dr. New Doctor',
      firstName: 'Dr. New',
      lastName: 'Doctor',
      name: { gu: 'ડૉ. નવા ડૉક્ટર', en: 'Dr. New Doctor', hi: 'डॉ. नए डॉक्टर' },
      degree: 'BAMS',
      registration: 'Reg. GB I 00000',
      specialty: {
        gu: 'આયુર્વેદિક પરામર્શ અને નાડી પરીક્ષણ',
        en: 'Ayurvedic Consultation & Nadi Parikshan',
        hi: 'आयुर्वेदिक परामर्श एवं नाड़ी परीक्षण',
      },
      experience: {
        gu: 'અનુભવી આયુર્વેદ ચિકિત્સક',
        en: 'Experienced Ayurvedic Physician',
        hi: 'अनुभवी आयुर्वेद चिकित्सक',
      },
      languages: {
        gu: 'ગુજરાતી · હિન્દી · અંગ્રેજી',
        en: 'Gujarati · Hindi · English',
        hi: 'गुजराती · हिन्दी · अंग्रेज़ी',
      },
      teamPhoto: resolveDoctorPhoto('', id),
      cardPhoto: resolveDoctorPhoto('', id),
      bio: {
        gu: 'દર્દીની પ્રકૃતિ અને મૂળ કારણ સમજીને વ્યક્તિગત આયુર્वेदિક સારવાર આપે છે.',
        en: 'Provides personalized root-cause Ayurvedic consultation.',
        hi: 'प्रकृति और मूल कारण को समझकर व्यक्तिगत आयुर्वेदिक उपचार।',
      },
      focusAreas: [],
    };
    setDraft((prev) => ({ ...prev, doctors: [...prev.doctors, nextDoc] }));
    setStatusMsg('New doctor added to editor. Fill details and click Save Doctors.');
  };

  const removeDoctor = (idx: number) => {
    if (draft.doctors.length <= 1) {
      setErrorMsg('At least 1 doctor must remain on the website.');
      return;
    }
    setDraft((prev) => ({
      ...prev,
      doctors: prev.doctors.filter((_, i) => i !== idx),
    }));
  };

  const handlePhotoUpload = async (idx: number, file: File) => {
    setErrorMsg('');
    setStatusMsg('Compressing doctor photo...');
    try {
      const res = await compressPhotoWithStats(file, 640, 140000);
      updateDoctor(idx, { teamPhoto: res.dataUrl, cardPhoto: res.dataUrl });
      const fmt = res.mimeType === 'image/webp' ? 'WebP' : 'JPEG';
      setStatusMsg(
        `Photo compressed (${fmt}): ${formatSavingsLabel(res.originalBytes, res.compressedBytes)}. Click "Save Doctors & Founders Live" to publish.`
      );
    } catch {
      setStatusMsg('');
      setErrorMsg('Could not process this image. Please try a JPG, PNG, or WebP photo.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const saved = await saveTeamContentAdmin(draft);
      setDraft(saved);
      onTeamSaved(saved, true);
      setStatusMsg('Doctors & Founders saved and published live!');
    } catch {
      setErrorMsg('Failed to save doctors. Please check your image sizes and admin access.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <SafeSnapshotBar
        title="Doctors & Founders — Safe Backup & Default"
        hasCustomOverride={hasCustomOverride}
        hasBackup={hasBackup}
        saving={saving}
        statusMsg={statusMsg}
        errorMsg={errorMsg}
        onSaveBackup={async () => {
          setSaving(true);
          setErrorMsg('');
          try {
            await saveTeamBackupAdmin(draft);
            setHasBackup(true);
            setStatusMsg('Doctors backup saved safely.');
          } catch {
            setErrorMsg('Failed to save doctors backup.');
          } finally {
            setSaving(false);
          }
        }}
        onExportJson={() => {
          downloadJsonFile(sanitizeTeamContent(draft, true), 'sunshine-doctors-backup.json');
          setStatusMsg('Doctors JSON backup downloaded.');
        }}
        onImportJson={(file) => {
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const parsed = JSON.parse(String(reader.result || '{}'));
              setDraft(sanitizeTeamContent(parsed, false));
              setErrorMsg('');
              setStatusMsg('Doctors JSON loaded. Click "Save Doctors & Founders Live" to publish.');
            } catch {
              setErrorMsg('Invalid JSON file.');
            }
          };
          reader.readAsText(file);
        }}
        onRestoreBackup={async () => {
          setSaving(true);
          setErrorMsg('');
          try {
            const bak = await fetchTeamBackup();
            if (bak) {
              setDraft(bak);
              setStatusMsg('Previous doctors backup loaded. Click Save to publish.');
            } else {
              setHasBackup(false);
              setErrorMsg('No doctors backup found.');
            }
          } catch {
            setErrorMsg('Failed to load doctors backup.');
          } finally {
            setSaving(false);
          }
        }}
        onResetDefaultAll={async () => {
          setSaving(true);
          setErrorMsg('');
          try {
            await resetTeamToDefaultAdmin(hasCustomOverride ? teamContent : null);
            if (hasCustomOverride) setHasBackup(true);
            const fresh = cloneDefaultTeamContent();
            setDraft(fresh);
            onTeamSaved(fresh, false);
            setStatusMsg('Restored original default Doctors & Founders! Previous edits backed up.');
          } catch {
            setErrorMsg('Failed to restore original default doctors.');
          } finally {
            setSaving(false);
          }
        }}
      />

      <form onSubmit={handleSave} className="space-y-5">
        {/* Founders */}
        <section className="space-y-3 rounded-2xl border border-[#e3d9c3] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ece5d5] pb-3">
            <h3 className="font-display text-lg font-bold text-[#143f34]">Founders Leadership Names</h3>
            <button
              type="button"
              onClick={() =>
                setDraft((prev) => ({ ...prev, founders: cloneDefaultTeamContent().founders }))
              }
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#d6ccb4] bg-[#fbf8f0] px-3 text-xs font-semibold text-[#4c6256] hover:bg-[#f2ebda]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Load Default
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-[#143f34]">
              Founder 1 Name
              <input
                type="text"
                maxLength={80}
                value={draft.founders[0]}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, founders: [e.target.value, prev.founders[1]] }))
                }
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal"
              />
            </label>
            <label className="block text-xs font-semibold text-[#143f34]">
              Founder 2 Name
              <input
                type="text"
                maxLength={80}
                value={draft.founders[1]}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, founders: [prev.founders[0], e.target.value] }))
                }
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal"
              />
            </label>
          </div>
        </section>

        {/* Doctors List */}
        <section className="space-y-4 rounded-2xl border border-[#e3d9c3] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ece5d5] pb-3">
            <div>
              <h3 className="font-display text-lg font-bold text-[#143f34]">
                Doctors ({draft.doctors.length})
              </h3>
              <p className="text-xs text-[#5a7165]">
                Updates both the Team cards and the Appointment Booking doctor selector.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-[#dfd5be] bg-[#fbf8f0] p-0.5">
                {([
                  { id: 'gu', label: 'ગુજરાતી' },
                  { id: 'en', label: 'EN' },
                  { id: 'hi', label: 'हिंदी' },
                ] as { id: Lang; label: string }[]).map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setEditLang(l.id)}
                    className={`min-h-[30px] rounded-md px-2.5 text-xs font-semibold ${
                      editLang === l.id ? 'bg-[#103e32] text-white' : 'text-[#4c6256]'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={addDoctor}
                disabled={draft.doctors.length >= 12}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#155340] px-3 text-xs font-semibold text-white hover:bg-[#103e32] disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add Doctor
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {draft.doctors.map((doc, idx) => (
              <div
                key={doc.id}
                className="space-y-3 rounded-2xl border border-[#d8e3da] bg-[#fbfdf9] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <img
                      src={resolveDoctorPhoto(doc.teamPhoto, doc.id)}
                      alt={doc.displayName}
                      className="h-14 w-14 rounded-xl border border-[#d6ccb4] bg-white object-cover object-top"
                    />
                    <div>
                      <p className="text-sm font-bold text-[#143f34]">
                        {idx + 1}. {doc.displayName}
                      </p>
                      <p className="text-xs text-[#5a7165]">
                        {doc.degree} {doc.registration ? `· ${doc.registration}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveDoctor(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move doctor up"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d2ddd5] bg-white text-[#143f34] disabled:opacity-35"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveDoctor(idx, 1)}
                      disabled={idx === draft.doctors.length - 1}
                      aria-label="Move doctor down"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d2ddd5] bg-white text-[#143f34] disabled:opacity-35"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeDoctor(idx)}
                      disabled={draft.doctors.length <= 1}
                      aria-label="Remove doctor"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e5c2b9] bg-white text-[#8f2d14] hover:bg-[#fbece7] disabled:opacity-35"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <label className="block text-xs font-semibold text-[#143f34]">
                    Full Display Name
                    <input
                      type="text"
                      maxLength={80}
                      value={doc.displayName}
                      onChange={(e) => updateDoctor(idx, { displayName: e.target.value })}
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-[#bdcec3] bg-white px-3 text-xs font-normal"
                    />
                  </label>
                  <label className="block text-xs font-semibold text-[#143f34]">
                    First Name (Bold)
                    <input
                      type="text"
                      maxLength={50}
                      value={doc.firstName}
                      onChange={(e) => updateDoctor(idx, { firstName: e.target.value })}
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-[#bdcec3] bg-white px-3 text-xs font-normal"
                    />
                  </label>
                  <label className="block text-xs font-semibold text-[#143f34]">
                    Last Name (Italic)
                    <input
                      type="text"
                      maxLength={50}
                      value={doc.lastName}
                      onChange={(e) => updateDoctor(idx, { lastName: e.target.value })}
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-[#bdcec3] bg-white px-3 text-xs font-normal"
                    />
                  </label>
                  <label className="block text-xs font-semibold text-[#143f34]">
                    Degree
                    <input
                      type="text"
                      maxLength={60}
                      value={doc.degree}
                      onChange={(e) => updateDoctor(idx, { degree: e.target.value })}
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-[#bdcec3] bg-white px-3 text-xs font-normal"
                    />
                  </label>
                  <label className="block text-xs font-semibold text-[#143f34]">
                    Registration No.
                    <input
                      type="text"
                      maxLength={60}
                      value={doc.registration}
                      onChange={(e) => updateDoctor(idx, { registration: e.target.value })}
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-[#bdcec3] bg-white px-3 text-xs font-normal"
                    />
                  </label>
                  <label className="block text-xs font-semibold text-[#143f34]">
                    Booking Dropdown Name ({editLang.toUpperCase()})
                    <input
                      type="text"
                      maxLength={80}
                      value={doc.name[editLang]}
                      onChange={(e) => updateDoctorLoc(idx, 'name', e.target.value)}
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-[#bdcec3] bg-white px-3 text-xs font-normal"
                    />
                  </label>
                  <label className="block text-xs font-semibold text-[#143f34] sm:col-span-3">
                    Specialty ({editLang.toUpperCase()})
                    <input
                      type="text"
                      maxLength={160}
                      value={doc.specialty[editLang]}
                      onChange={(e) => updateDoctorLoc(idx, 'specialty', e.target.value)}
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-[#bdcec3] bg-white px-3 text-xs font-normal"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-[#e2ebe4] pt-2.5">
                  <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#155340] bg-white px-3 text-xs font-semibold text-[#155340] hover:bg-[#eef7f1]">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" /> Upload Portrait Photo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handlePhotoUpload(idx, file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  {(doc.id === 'chandrika' || doc.id === 'feni') && (
                    <button
                      type="button"
                      onClick={() => {
                        const def = resolveDoctorPhoto('', doc.id);
                        updateDoctor(idx, { teamPhoto: def, cardPhoto: def });
                      }}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#d6ccb4] bg-[#fbf8f0] px-2.5 text-xs font-semibold text-[#4c6256]"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" /> Default Photo
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#e3d9c3] bg-white px-5 py-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#155340] px-6 text-sm font-semibold text-white hover:bg-[#103e32] disabled:opacity-60"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving...' : 'Save Doctors & Founders Live'}
          </button>
          <span className="text-xs text-[#5a7165]">Original default doctors remain safely backed up separately.</span>
        </div>
      </form>
    </div>
  );
};

// ============================================================
// 2. PHOTO GALLERY EDITOR (Defaults + Custom Uploads Collection)
// ============================================================
interface GalleryAdminEditorProps {
  customItems: GalleryPhoto[];
  settings: GallerySettings;
  hasCustomOverride: boolean;
  onGalleryUpdated: (nextCustom: GalleryPhoto[], nextSettings: GallerySettings, hasOverride: boolean) => void;
}

export const GalleryAdminEditor: React.FC<GalleryAdminEditorProps> = ({
  customItems,
  settings,
  hasCustomOverride,
  onGalleryUpdated,
}) => {
  const [draftSettings, setDraftSettings] = useState<GallerySettings>(() =>
    sanitizeGallerySettings(settings)
  );
  const [hasBackup, setHasBackup] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [newTitle, setNewTitle] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newCrop, setNewCrop] = useState<'object-center' | 'object-top' | 'object-[50%_30%]'>('object-center');
  const [newAspect, setNewAspect] = useState<'aspect-[4/5]' | 'aspect-square' | 'aspect-[4/3]'>('aspect-[4/5]');

  useEffect(() => {
    setDraftSettings(sanitizeGallerySettings(settings));
  }, [settings]);

  useEffect(() => {
    let active = true;
    fetchGallerySettingsBackup().then((bak) => {
      if (active) setHasBackup(Boolean(bak));
    });
    return () => {
      active = false;
    };
  }, []);

  const defaultIdSet = new Set(INITIAL_GALLERY.map((p) => p.id));
  const allById = new Map<string, { photo: GalleryPhoto; isDefault: boolean }>();
  INITIAL_GALLERY.forEach((p) => allById.set(p.id, { photo: p, isDefault: true }));
  customItems.forEach((c) => allById.set(c.id, { photo: c, isDefault: false }));

  const orderedEntries: { photo: GalleryPhoto; isDefault: boolean }[] = [];
  const used = new Set<string>();
  for (const id of draftSettings.order) {
    const entry = allById.get(id);
    if (entry && !used.has(id)) {
      orderedEntries.push(entry);
      used.add(id);
    }
  }
  for (const [id, entry] of allById.entries()) {
    if (!used.has(id)) orderedEntries.push(entry);
  }

  const movePhoto = (idx: number, dir: -1 | 1) => {
    const ids = orderedEntries.map((e) => e.photo.id);
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= ids.length) return;
    const tmp = ids[idx];
    ids[idx] = ids[nextIdx];
    ids[nextIdx] = tmp;
    setDraftSettings((prev) => ({ ...prev, order: ids }));
  };

  const toggleDefaultHidden = (id: string) => {
    setDraftSettings((prev) => {
      const set = new Set(prev.hiddenDefaultIds);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      return { ...prev, hiddenDefaultIds: Array.from(set) };
    });
  };

  const updateOverrideText = (id: string, field: 'title' | 'caption', value: string, fallback: GalleryPhoto) => {
    setDraftSettings((prev) => {
      const existing = prev.overrides[id] || { title: fallback.title, caption: fallback.caption };
      return {
        ...prev,
        overrides: {
          ...prev.overrides,
          [id]: { ...existing, [field]: value },
        },
      };
    });
  };

  const handleUploadNewPhoto = async (file: File) => {
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('Compressing & uploading gallery photo...');
    try {
      const res = await compressPhotoWithStats(file, 900, 220000);
      const id = `gal_custom_${Date.now()}`;
      const newItem = await saveGalleryItemAdmin({
        id,
        title: newTitle.trim() || file.name.replace(/\.[^.]+$/, '').slice(0, 60) || 'Clinic Photo',
        caption: newCaption.trim(),
        src: res.dataUrl,
        addedAt: Date.now(),
        aspectClass: newAspect,
        objectPositionClass: newCrop,
      });
      const nextCustom = [newItem, ...customItems];
      const nextOrder = [newItem.id, ...orderedEntries.map((e) => e.photo.id).filter((x) => x !== newItem.id)];
      const nextSettings = await saveGallerySettingsAdmin({ ...draftSettings, order: nextOrder });
      setDraftSettings(nextSettings);
      onGalleryUpdated(nextCustom, nextSettings, true);
      setNewTitle('');
      setNewCaption('');
      const fmt = res.mimeType === 'image/webp' ? 'WebP' : 'JPEG';
      setStatusMsg(`Photo live in gallery! Compressed (${fmt}): ${formatSavingsLabel(res.originalBytes, res.compressedBytes)}`);
    } catch {
      setStatusMsg('');
      setErrorMsg('Upload failed. Please try a JPG/PNG/WebP image under 5 MB.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddUrlPhoto = async () => {
    const trimmed = newUrl.trim();
    if (!/^https:\/\//i.test(trimmed)) {
      setErrorMsg('Please enter a valid https:// image URL.');
      return;
    }
    setSaving(true);
    setErrorMsg('');
    try {
      const id = `gal_custom_${Date.now()}`;
      const newItem = await saveGalleryItemAdmin({
        id,
        title: newTitle.trim() || 'Clinic Photo',
        caption: newCaption.trim(),
        src: trimmed,
        addedAt: Date.now(),
        aspectClass: newAspect,
        objectPositionClass: newCrop,
      });
      const nextCustom = [newItem, ...customItems];
      const nextOrder = [newItem.id, ...orderedEntries.map((e) => e.photo.id).filter((x) => x !== newItem.id)];
      const nextSettings = await saveGallerySettingsAdmin({ ...draftSettings, order: nextOrder });
      setDraftSettings(nextSettings);
      onGalleryUpdated(nextCustom, nextSettings, true);
      setNewTitle('');
      setNewCaption('');
      setNewUrl('');
      setStatusMsg('Photo URL added to live gallery!');
    } catch {
      setErrorMsg('Failed to add photo URL.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCustom = async (id: string) => {
    if (defaultIdSet.has(id)) return;
    setSaving(true);
    setErrorMsg('');
    try {
      await deleteGalleryItemAdmin(id);
      const nextCustom = customItems.filter((c) => c.id !== id);
      const nextSettings = {
        ...draftSettings,
        order: draftSettings.order.filter((x) => x !== id),
      };
      setDraftSettings(nextSettings);
      onGalleryUpdated(nextCustom, nextSettings, hasCustomOverride);
      setStatusMsg('Custom photo deleted from gallery.');
    } catch {
      setErrorMsg('Failed to delete photo.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveOrderAndText = async () => {
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      // Save edits for custom items directly if overridden
      const updatedCustom: GalleryPhoto[] = [];
      for (const c of customItems) {
        const ov = draftSettings.overrides[c.id];
        if (ov && (ov.title !== c.title || ov.caption !== c.caption)) {
          const savedItem = await saveGalleryItemAdmin({
            ...c,
            title: ov.title || c.title,
            caption: ov.caption,
          });
          updatedCustom.push(savedItem);
        } else {
          updatedCustom.push(c);
        }
      }
      const nextOverrides = { ...draftSettings.overrides };
      for (const c of updatedCustom) {
        delete nextOverrides[c.id];
      }
      const nextSettings = await saveGallerySettingsAdmin({
        hiddenDefaultIds: draftSettings.hiddenDefaultIds,
        order: orderedEntries.map((e) => e.photo.id),
        overrides: nextOverrides,
      });
      setDraftSettings(nextSettings);
      onGalleryUpdated(updatedCustom, nextSettings, true);
      setStatusMsg('Gallery order, visibility & captions saved live!');
    } catch {
      setErrorMsg('Failed to save gallery settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <SafeSnapshotBar
        title="Photo Gallery — Safe Backup & Default"
        hasCustomOverride={hasCustomOverride}
        hasBackup={hasBackup}
        saving={saving}
        statusMsg={statusMsg}
        errorMsg={errorMsg}
        onSaveBackup={async () => {
          setSaving(true);
          setErrorMsg('');
          try {
            await saveGallerySettingsBackupAdmin(draftSettings);
            setHasBackup(true);
            setStatusMsg('Gallery layout & visibility backup saved.');
          } catch {
            setErrorMsg('Failed to save gallery backup.');
          } finally {
            setSaving(false);
          }
        }}
        onExportJson={() => {
          downloadJsonFile(draftSettings, 'sunshine-gallery-settings-backup.json');
          setStatusMsg('Gallery settings JSON downloaded.');
        }}
        onImportJson={(file) => {
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const parsed = JSON.parse(String(reader.result || '{}'));
              setDraftSettings(sanitizeGallerySettings(parsed));
              setErrorMsg('');
              setStatusMsg('Gallery settings JSON loaded. Click "Save Gallery Order & Text" to publish.');
            } catch {
              setErrorMsg('Invalid JSON file.');
            }
          };
          reader.readAsText(file);
        }}
        onRestoreBackup={async () => {
          setSaving(true);
          setErrorMsg('');
          try {
            const bak = await fetchGallerySettingsBackup();
            if (bak) {
              setDraftSettings(bak);
              setStatusMsg('Previous gallery backup loaded. Click "Save Gallery Order & Text" to publish.');
            } else {
              setHasBackup(false);
              setErrorMsg('No gallery backup found.');
            }
          } catch {
            setErrorMsg('Failed to load gallery backup.');
          } finally {
            setSaving(false);
          }
        }}
        onResetDefaultAll={async () => {
          setSaving(true);
          setErrorMsg('');
          try {
            await resetGallerySettingsToDefaultAdmin(hasCustomOverride ? settings : null);
            if (hasCustomOverride) setHasBackup(true);
            const fresh = cloneDefaultGallerySettings();
            setDraftSettings(fresh);
            onGalleryUpdated(customItems, fresh, false);
            setStatusMsg('Original default gallery visibility, captions & order restored! (Custom uploads kept safe below.)');
          } catch {
            setErrorMsg('Failed to restore original default gallery settings.');
          } finally {
            setSaving(false);
          }
        }}
      />

      {/* Add New Gallery Photo */}
      <section className="space-y-3 rounded-2xl border border-[#e3d9c3] bg-white p-5">
        <h3 className="font-display text-lg font-bold text-[#143f34]">Add New Gallery Photo</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block text-xs font-semibold text-[#143f34]">
            Photo Title
            <input
              type="text"
              maxLength={120}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Panchakarma Therapy Room"
              className="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-xs font-normal"
            />
          </label>
          <label className="block text-xs font-semibold text-[#143f34]">
            Short Caption
            <input
              type="text"
              maxLength={240}
              value={newCaption}
              onChange={(e) => setNewCaption(e.target.value)}
              placeholder="e.g. Calm, hygienic clinic interior"
              className="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-xs font-normal"
            />
          </label>
          <label className="block text-xs font-semibold text-[#143f34]">
            Frame Shape
            <select
              value={newAspect}
              onChange={(e) => setNewAspect(e.target.value as typeof newAspect)}
              className="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-xs font-normal"
            >
              <option value="aspect-[4/5]">Portrait (4:5)</option>
              <option value="aspect-square">Square (1:1)</option>
              <option value="aspect-[4/3]">Landscape (4:3)</option>
            </select>
          </label>
          <label className="block text-xs font-semibold text-[#143f34]">
            Crop Focus
            <select
              value={newCrop}
              onChange={(e) => setNewCrop(e.target.value as typeof newCrop)}
              className="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-xs font-normal"
            >
              <option value="object-center">Center</option>
              <option value="object-top">Top (Faces / Heads)</option>
              <option value="object-[50%_30%]">Upper Middle</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl bg-[#155340] px-4 text-xs font-semibold text-white hover:bg-[#103e32]">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" /> Upload Photo File
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={saving}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUploadNewPhoto(file);
                e.target.value = '';
              }}
            />
          </label>
          <div className="flex min-w-[220px] flex-1 gap-2">
            <input
              type="url"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="Or paste https:// image URL"
              className="min-h-[40px] min-w-0 flex-1 rounded-xl border border-[#bdcec3] bg-white px-3 text-xs"
            />
            <button
              type="button"
              disabled={saving}
              onClick={handleAddUrlPhoto}
              className="min-h-[40px] shrink-0 rounded-xl border border-[#155340] bg-white px-3.5 text-xs font-semibold text-[#155340] hover:bg-[#eef7f1] disabled:opacity-50"
            >
              Add URL
            </button>
          </div>
        </div>
      </section>

      {/* Reorder / Edit / Hide Gallery Photos */}
      <section className="space-y-3 rounded-2xl border border-[#e3d9c3] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ece5d5] pb-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#143f34]">
              Manage Gallery Photos ({orderedEntries.length})
            </h3>
            <p className="text-xs text-[#5a7165]">
              Default photos can be hidden anytime (never deleted). Reorder or rename any photo.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveOrderAndText}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#155340] px-4 text-xs font-semibold text-white hover:bg-[#103e32] disabled:opacity-60"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" /> Save Gallery Order &amp; Text
          </button>
        </div>

        <div className="space-y-2.5">
          {orderedEntries.map(({ photo, isDefault }, idx) => {
            const isHidden = isDefault && draftSettings.hiddenDefaultIds.includes(photo.id);
            const ov = draftSettings.overrides[photo.id];
            const displayTitle = ov?.title !== undefined ? ov.title : photo.title;
            const displayCaption = ov?.caption !== undefined ? ov.caption : photo.caption;
            return (
              <div
                key={photo.id}
                className={`flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center ${
                  isHidden
                    ? 'border-[#e5c2b9] bg-[#fdf5f3] opacity-75'
                    : 'border-[#d8e3da] bg-[#fbfdf9]'
                }`}
              >
                <img
                  src={photo.src}
                  alt={displayTitle}
                  className="h-16 w-20 shrink-0 rounded-lg border border-[#d6ccb4] bg-[#f3efe5] object-cover"
                />
                <div className="grid min-w-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    maxLength={120}
                    value={displayTitle}
                    onChange={(e) => updateOverrideText(photo.id, 'title', e.target.value, photo)}
                    placeholder="Photo title"
                    className="min-h-[36px] rounded-lg border border-[#bdcec3] bg-white px-2.5 text-xs font-semibold text-[#143f34]"
                  />
                  <input
                    type="text"
                    maxLength={240}
                    value={displayCaption}
                    onChange={(e) => updateOverrideText(photo.id, 'caption', e.target.value, photo)}
                    placeholder="Caption"
                    className="min-h-[36px] rounded-lg border border-[#bdcec3] bg-white px-2.5 text-xs text-[#435b50]"
                  />
                  <p className="text-[11px] font-semibold text-[#5a7165] sm:col-span-2">
                    {isDefault ? 'Original Default Photo' : 'Custom Uploaded Photo'}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => movePhoto(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move photo up"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d2ddd5] bg-white text-[#143f34] disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => movePhoto(idx, 1)}
                    disabled={idx === orderedEntries.length - 1}
                    aria-label="Move photo down"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d2ddd5] bg-white text-[#143f34] disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  {isDefault ? (
                    <button
                      type="button"
                      onClick={() => toggleDefaultHidden(photo.id)}
                      className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold ${
                        isHidden
                          ? 'border-[#c9bfab] bg-white text-[#6a5f4c]'
                          : 'border-[#155340] bg-[#eef7f1] text-[#155340]'
                      }`}
                    >
                      {isHidden ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> Hidden
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" /> Visible
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleDeleteCustom(photo.id)}
                      aria-label="Delete custom photo"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e5c2b9] bg-white text-[#8f2d14] hover:bg-[#fbece7]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

// ============================================================
// 3. FAQS EDITOR
// ============================================================
interface FaqsAdminEditorProps {
  faqs: FaqItem[];
  hasCustomOverride: boolean;
  onFaqsSaved: (next: FaqItem[], hasOverride: boolean) => void;
}

export const FaqsAdminEditor: React.FC<FaqsAdminEditorProps> = ({
  faqs,
  hasCustomOverride,
  onFaqsSaved,
}) => {
  const [draft, setDraft] = useState<FaqItem[]>(() => sanitizeFaqs(faqs));
  const [editLang, setEditLang] = useState<Lang>('gu');
  const [hasBackup, setHasBackup] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setDraft(sanitizeFaqs(faqs));
  }, [faqs]);

  useEffect(() => {
    let active = true;
    fetchFaqsBackup().then((bak) => {
      if (active) setHasBackup(Boolean(bak));
    });
    return () => {
      active = false;
    };
  }, []);

  const updateFaq = (idx: number, field: 'question' | 'answer', value: string) => {
    setDraft((prev) =>
      prev.map((item, i) =>
        i === idx ? { ...item, [field]: { ...item[field], [editLang]: value } } : item
      )
    );
  };

  const moveFaq = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= draft.length) return;
    setDraft((prev) => {
      const copy = [...prev];
      const tmp = copy[idx];
      copy[idx] = copy[nextIdx];
      copy[nextIdx] = tmp;
      return copy;
    });
  };

  const addFaq = () => {
    if (draft.length >= 40) return;
    setDraft((prev) => [
      ...prev,
      {
        id: `faq_${Date.now()}`,
        question: { gu: 'નવો પ્રશ્ન લખો', en: 'Enter new question', hi: 'नया प्रश्न लिखें' },
        answer: { gu: 'અહીં જવાબ લખો.', en: 'Enter answer here.', hi: 'यहाँ उत्तर लिखें।' },
      },
    ]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const saved = await saveFaqsAdmin(draft);
      setDraft(saved);
      onFaqsSaved(saved, true);
      setStatusMsg('FAQs saved and published live!');
    } catch {
      setErrorMsg('Failed to save FAQs.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <SafeSnapshotBar
        title="FAQs (Questions & Answers) — Safe Backup & Default"
        hasCustomOverride={hasCustomOverride}
        hasBackup={hasBackup}
        saving={saving}
        statusMsg={statusMsg}
        errorMsg={errorMsg}
        onSaveBackup={async () => {
          setSaving(true);
          setErrorMsg('');
          try {
            await saveFaqsBackupAdmin(draft);
            setHasBackup(true);
            setStatusMsg('FAQs backup saved safely.');
          } catch {
            setErrorMsg('Failed to save FAQs backup.');
          } finally {
            setSaving(false);
          }
        }}
        onExportJson={() => {
          downloadJsonFile({ items: draft }, 'sunshine-faqs-backup.json');
          setStatusMsg('FAQs JSON downloaded.');
        }}
        onImportJson={(file) => {
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const parsed = JSON.parse(String(reader.result || '{}'));
              setDraft(sanitizeFaqs(parsed));
              setErrorMsg('');
              setStatusMsg('FAQs JSON loaded. Click "Save FAQs Live" to publish.');
            } catch {
              setErrorMsg('Invalid JSON file.');
            }
          };
          reader.readAsText(file);
        }}
        onRestoreBackup={async () => {
          setSaving(true);
          setErrorMsg('');
          try {
            const bak = await fetchFaqsBackup();
            if (bak) {
              setDraft(bak);
              setStatusMsg('Previous FAQs backup loaded. Click "Save FAQs Live" to publish.');
            } else {
              setHasBackup(false);
              setErrorMsg('No FAQs backup found.');
            }
          } catch {
            setErrorMsg('Failed to load FAQs backup.');
          } finally {
            setSaving(false);
          }
        }}
        onResetDefaultAll={async () => {
          setSaving(true);
          setErrorMsg('');
          try {
            await resetFaqsToDefaultAdmin(hasCustomOverride ? faqs : null);
            if (hasCustomOverride) setHasBackup(true);
            const fresh = cloneDefaultFaqs();
            setDraft(fresh);
            onFaqsSaved(fresh, false);
            setStatusMsg('Restored original default FAQs! Previous edits backed up.');
          } catch {
            setErrorMsg('Failed to restore original default FAQs.');
          } finally {
            setSaving(false);
          }
        }}
      />

      <form onSubmit={handleSave} className="space-y-4">
        <section className="space-y-4 rounded-2xl border border-[#e3d9c3] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ece5d5] pb-3">
            <div>
              <h3 className="font-display text-lg font-bold text-[#143f34]">
                Manage FAQs ({draft.length})
              </h3>
              <p className="text-xs text-[#5a7165]">
                Edit questions &amp; answers in Gujarati, English &amp; Hindi.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-[#dfd5be] bg-[#fbf8f0] p-0.5">
                {([
                  { id: 'gu', label: 'ગુજરાતી' },
                  { id: 'en', label: 'EN' },
                  { id: 'hi', label: 'हिंदी' },
                ] as { id: Lang; label: string }[]).map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setEditLang(l.id)}
                    className={`min-h-[30px] rounded-md px-2.5 text-xs font-semibold ${
                      editLang === l.id ? 'bg-[#103e32] text-white' : 'text-[#4c6256]'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={addFaq}
                disabled={draft.length >= 40}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#155340] px-3 text-xs font-semibold text-white hover:bg-[#103e32] disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add FAQ
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {draft.map((item, idx) => (
              <div
                key={item.id}
                className="space-y-2.5 rounded-xl border border-[#d8e3da] bg-[#fbfdf9] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#143f34]">FAQ #{idx + 1}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveFaq(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move FAQ up"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d2ddd5] bg-white text-[#143f34] disabled:opacity-35"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveFaq(idx, 1)}
                      disabled={idx === draft.length - 1}
                      aria-label="Move FAQ down"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d2ddd5] bg-white text-[#143f34] disabled:opacity-35"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Delete FAQ"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e5c2b9] bg-white text-[#8f2d14] hover:bg-[#fbece7]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  maxLength={200}
                  value={item.question[editLang]}
                  onChange={(e) => updateFaq(idx, 'question', e.target.value)}
                  placeholder={`Question (${editLang.toUpperCase()})`}
                  className="min-h-[40px] w-full rounded-lg border border-[#bdcec3] bg-white px-3 text-sm font-semibold text-[#143f34]"
                />
                <textarea
                  rows={2}
                  maxLength={700}
                  value={item.answer[editLang]}
                  onChange={(e) => updateFaq(idx, 'answer', e.target.value)}
                  placeholder={`Answer (${editLang.toUpperCase()})`}
                  className="w-full rounded-lg border border-[#bdcec3] bg-white px-3 py-2 text-xs text-[#435b50]"
                />
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#e3d9c3] bg-white px-5 py-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#155340] px-6 text-sm font-semibold text-white hover:bg-[#103e32] disabled:opacity-60"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving...' : 'Save FAQs Live'}
          </button>
          <span className="text-xs text-[#5a7165]">Changes update the public FAQ section immediately.</span>
        </div>
      </form>
    </div>
  );
};
