import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { CLINIC_ASSETS } from '../data/clinicData';
import { compressPhotoWithStats } from '../data/defaultDirectoryData';
import { formatSavingsLabel } from '../utils/mediaCompressor';
import {
  cloneDefaultGuideVideos,
  cloneDefaultTreatments,
  getYouTubeId,
  getYouTubeThumbUrl,
  resolveTreatmentImage,
  resolveVideoPoster,
  sanitizeGuideVideos,
  sanitizeTreatments,
} from '../data/defaultPhase3Data';
import type { GuideVideo, Lang, LocalizedText, TreatmentGuide } from '../types';
import {
  fetchGuideVideosBackup,
  fetchTreatmentsBackup,
  resetGuideVideosToDefaultAdmin,
  resetTreatmentsToDefaultAdmin,
  saveGuideVideosAdmin,
  saveGuideVideosBackupAdmin,
  saveTreatmentsAdmin,
  saveTreatmentsBackupAdmin,
} from '../utils/clinicFirestore';
import { SafeSnapshotBar } from './Phase2AdminEditors';

const LANG_OPTIONS: { id: Lang; label: string }[] = [
  { id: 'gu', label: 'ગુજરાતી' },
  { id: 'en', label: 'EN' },
  { id: 'hi', label: 'हिंदी' },
];

const CATEGORY_OPTIONS: { id: TreatmentGuide['category']; label: string }[] = [
  { id: 'core', label: 'Core Care' },
  { id: 'digestive', label: 'Digestive' },
  { id: 'lifestyle', label: 'Lifestyle' },
  { id: 'women', label: "Women's Health" },
  { id: 'pain', label: 'Pain & Joints' },
];

function downloadJsonFile(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function linesToLocArray(
  existing: LocalizedText[],
  text: string,
  editLang: Lang
): LocalizedText[] {
  const lines = text.split('\n');
  const maxLen = Math.max(lines.length, 0);
  const next: LocalizedText[] = [];
  for (let i = 0; i < maxLen; i++) {
    const val = (lines[i] ?? '').trim();
    const prev = existing[i] || { gu: '', en: '', hi: '' };
    if (!val && !prev.gu && !prev.en && !prev.hi) continue;
    if (!val) {
      // If user deleted the line in this language and other langs match or only this line existed, skip it
      continue;
    }
    next.push({
      gu: editLang === 'gu' ? val : prev.gu || val,
      en: editLang === 'en' ? val : prev.en || val,
      hi: editLang === 'hi' ? val : prev.hi || val,
    });
  }
  return next;
}

// ============================================================
// TREATMENTS ADMIN EDITOR
// ============================================================
interface TreatmentsAdminEditorProps {
  treatments: TreatmentGuide[];
  hasCustomOverride: boolean;
  onTreatmentsSaved: (next: TreatmentGuide[], hasCustomOverride: boolean) => void;
}

export const TreatmentsAdminEditor: React.FC<TreatmentsAdminEditorProps> = ({
  treatments,
  hasCustomOverride,
  onTreatmentsSaved,
}) => {
  const [draft, setDraft] = useState<TreatmentGuide[]>(() => sanitizeTreatments(treatments, false));
  const [editLang, setEditLang] = useState<Lang>('gu');
  const [expandedId, setExpandedId] = useState<string | null>(treatments[0]?.id || null);
  const [saving, setSaving] = useState(false);
  const [hasBackup, setHasBackup] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setDraft(sanitizeTreatments(treatments, false));
  }, [treatments]);

  useEffect(() => {
    let active = true;
    fetchTreatmentsBackup().then((bak) => {
      if (active) setHasBackup(Boolean(bak));
    });
    return () => {
      active = false;
    };
  }, []);

  const updateItem = (idx: number, updater: (item: TreatmentGuide) => TreatmentGuide) => {
    setDraft((prev) => prev.map((it, i) => (i === idx ? updater(it) : it)));
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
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

  const handleAdd = () => {
    if (draft.length >= 24) {
      setErrorMsg('Maximum 24 treatments allowed.');
      return;
    }
    const id = `tr_${Date.now()}`;
    const newItem: TreatmentGuide = {
      id,
      title: { gu: 'નવી સારવાર', en: 'New Treatment', hi: 'नया उपचार' },
      shortDesc: {
        gu: 'ટૂંકી માહિતી અહીં લખો.',
        en: 'Add short treatment summary here.',
        hi: 'संक्षिप्त विवरण यहाँ लिखें।',
      },
      category: 'core',
      spriteIndex: 0,
      isCoreCard: true,
      doshaNote: {
        gu: 'પ્રકૃતિ અનુસાર વ્યક્તિગત માર્ગદર્શન.',
        en: 'Personalized Prakriti-aligned guidance.',
        hi: 'प्रकृति अनुसार व्यक्तिगत मार्गदर्शन।',
      },
      symptoms: [{ gu: 'સામાન્ય લક્ષણ', en: 'Common symptom', hi: 'सामान्य लक्षण' }],
      careApproach: [{ gu: 'નાડી પરીક્ષણ અને આયુર્વેદિક સલાહ', en: 'Nadi Parikshan and personalized plan', hi: 'नाड़ी परीक्षण एवं व्यक्तिगत योजना' }],
      dietTips: {
        prefer: [{ gu: 'તાજો અને હળવો આહાર', en: 'Fresh, warm light meals', hi: 'ताज़ा एवं सुपाच्य भोजन' }],
        avoid: [{ gu: 'વાસી અને ભારે ખોરાક', en: 'Heavy leftovers and junk food', hi: 'बासी एवं भारी भोजन' }],
      },
      durationNote: {
        gu: 'ડૉક્ટરની સલાહ મુજબ સમયગાળો.',
        en: 'Duration guided by physician review.',
        hi: 'चिकित्सक परामर्श के अनुसार अवधि।',
      },
    };
    setDraft((prev) => [...prev, newItem]);
    setExpandedId(id);
    setStatusMsg('');
    setErrorMsg('');
  };

  const handleRemove = (idx: number) => {
    if (draft.length <= 1) return;
    setDraft((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleImageUpload = async (idx: number, file: File) => {
    setErrorMsg('');
    try {
      const res = await compressPhotoWithStats(file, 480, 65000);
      updateItem(idx, (it) => ({ ...it, image: res.dataUrl }));
      const fmt = res.mimeType === 'image/webp' ? 'WebP' : 'JPEG';
      setStatusMsg(
        `Image compressed (${fmt}): ${formatSavingsLabel(res.originalBytes, res.compressedBytes)}. Click "Save Treatments" to publish.`
      );
    } catch {
      setErrorMsg('Could not process image. Use a JPG/PNG/WebP under 5MB.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      const payloadForSize = sanitizeTreatments(draft, true);
      if (JSON.stringify({ items: payloadForSize }).length > 850000) {
        setErrorMsg('Total treatments data is too large. Please use HTTPS image links or fewer uploaded photos.');
        setSaving(false);
        return;
      }
      const saved = await saveTreatmentsAdmin(draft);
      setDraft(saved);
      onTreatmentsSaved(saved, true);
      setStatusMsg('Treatments saved & published live!');
    } catch {
      setErrorMsg('Failed to save treatments. Check admin access and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBackup = async () => {
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      await saveTreatmentsBackupAdmin(draft);
      setHasBackup(true);
      setStatusMsg('Treatments backup snapshot saved safely.');
    } catch {
      setErrorMsg('Failed to save treatments backup.');
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreBackup = async () => {
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      const bak = await fetchTreatmentsBackup();
      if (bak) {
        setDraft(bak);
        setStatusMsg('Backup loaded into editor. Click "Save Treatments" to publish.');
      } else {
        setHasBackup(false);
        setErrorMsg('No backup snapshot found.');
      }
    } catch {
      setErrorMsg('Failed to load backup snapshot.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefault = async () => {
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      await resetTreatmentsToDefaultAdmin(hasCustomOverride ? treatments : null);
      if (hasCustomOverride) setHasBackup(true);
      const fresh = cloneDefaultTreatments();
      setDraft(fresh);
      onTreatmentsSaved(fresh, false);
      setStatusMsg('Restored original default Treatments! Your previous edits were backed up.');
    } catch {
      setErrorMsg('Failed to restore original default Treatments.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-5">
      <SafeSnapshotBar
        title="Treatments — Safe Backup & Default Snapshot"
        hasCustomOverride={hasCustomOverride}
        hasBackup={hasBackup}
        saving={saving}
        statusMsg={statusMsg}
        errorMsg={errorMsg}
        onSaveBackup={handleSaveBackup}
        onExportJson={() => {
          downloadJsonFile(sanitizeTreatments(draft, true), `sunshine-treatments-${new Date().toISOString().slice(0, 10)}.json`);
          setStatusMsg('Treatments backup JSON downloaded.');
        }}
        onImportJson={(file) => {
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const parsed = JSON.parse(String(reader.result || '[]'));
              setDraft(sanitizeTreatments(parsed, false));
              setErrorMsg('');
              setStatusMsg('Treatments JSON loaded into editor. Click "Save Treatments" to publish.');
            } catch {
              setErrorMsg('Invalid JSON backup file.');
            }
          };
          reader.readAsText(file);
        }}
        onRestoreBackup={handleRestoreBackup}
        onResetDefaultAll={handleResetDefault}
      />

      <form onSubmit={handleSave} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-lg border border-[#dfd5be] bg-[#fbf8f0] p-0.5">
            {LANG_OPTIONS.map((l) => (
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
            onClick={handleAdd}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#155340] px-3.5 text-xs font-semibold text-white hover:bg-[#103e32]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add Treatment
          </button>
        </div>

        <div className="space-y-3">
          {draft.map((item, idx) => {
            const isExpanded = expandedId === item.id;
            const resolvedImg = resolveTreatmentImage(item.image, item.id);
            const spriteIdx = item.spriteIndex ?? 0;
            const posX = `${(spriteIdx % 3) * 50}%`;
            const posY = `${Math.floor(spriteIdx / 3) * 100}%`;

            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-[#e3d9c3] bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#fcfaf4] px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    {resolvedImg ? (
                      <img
                        src={resolvedImg}
                        alt={item.title.en}
                        className="h-11 w-11 shrink-0 rounded-lg border border-[#e3d9c3] object-cover bg-[#fff7eb]"
                      />
                    ) : item.isCoreCard ? (
                      <div
                        className="treatment-sprite h-11 w-11 shrink-0 rounded-lg border border-[#e3d9c3] bg-[#fff7eb]"
                        style={{
                          backgroundImage: `url(${CLINIC_ASSETS.careSprite})`,
                          backgroundPosition: `${posX} ${posY}`,
                        }}
                      />
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#e3d9c3] bg-[#f4efe2] text-xs font-bold text-[#143f34]">
                        +
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-bold text-[#143f34] sm:text-base">
                        {idx + 1}. {item.title[editLang] || item.title.en}
                      </p>
                      <p className="truncate text-[11px] text-[#5a7165]">
                        {item.isCoreCard ? 'Visual Card' : 'Extended Strip'} · {item.category}
                      </p>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-[#4f675b]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#4f675b]" />
                    )}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      aria-label="Move up"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cfc6b2] bg-white text-[#143f34] disabled:opacity-40"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draft.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      aria-label="Move down"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cfc6b2] bg-white text-[#143f34] disabled:opacity-40"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    {draft.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemove(idx)}
                        aria-label="Remove treatment"
                        className="inline-flex h-8 items-center rounded-lg border border-[#e3c8c2] bg-white px-2 text-xs font-semibold text-[#8f2d14] hover:bg-[#fbece7]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="space-y-4 border-t border-[#ece5d5] p-4 sm:p-5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="block text-xs font-semibold text-[#143f34]">
                        Treatment Title ({editLang.toUpperCase()})
                        <input
                          type="text"
                          maxLength={90}
                          value={item.title[editLang]}
                          onChange={(e) =>
                            updateItem(idx, (it) => ({
                              ...it,
                              title: { ...it.title, [editLang]: e.target.value },
                            }))
                          }
                          className="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-sm font-normal"
                        />
                      </label>

                      <div className="grid grid-cols-2 gap-2.5">
                        <label className="block text-xs font-semibold text-[#143f34]">
                          Category
                          <select
                            value={item.category}
                            onChange={(e) =>
                              updateItem(idx, (it) => ({
                                ...it,
                                category: e.target.value as TreatmentGuide['category'],
                              }))
                            }
                            className="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] bg-white px-2.5 text-xs font-normal"
                          >
                            {CATEGORY_OPTIONS.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="block text-xs font-semibold text-[#143f34]">
                          Display Style
                          <select
                            value={item.isCoreCard ? 'card' : 'strip'}
                            onChange={(e) =>
                              updateItem(idx, (it) => ({
                                ...it,
                                isCoreCard: e.target.value === 'card',
                              }))
                            }
                            className="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] bg-white px-2.5 text-xs font-normal"
                          >
                            <option value="card">Visual Card</option>
                            <option value="strip">Extended Strip</option>
                          </select>
                        </label>
                      </div>

                      <label className="block text-xs font-semibold text-[#143f34] sm:col-span-2">
                        Short Description ({editLang.toUpperCase()})
                        <textarea
                          rows={2}
                          maxLength={260}
                          value={item.shortDesc[editLang]}
                          onChange={(e) =>
                            updateItem(idx, (it) => ({
                              ...it,
                              shortDesc: { ...it.shortDesc, [editLang]: e.target.value },
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-[#bdcec3] px-3 py-2 text-sm font-normal"
                        />
                      </label>

                      <label className="block text-xs font-semibold text-[#143f34] sm:col-span-2">
                        Dosha / Root-Cause Note ({editLang.toUpperCase()})
                        <textarea
                          rows={2}
                          maxLength={240}
                          value={item.doshaNote[editLang]}
                          onChange={(e) =>
                            updateItem(idx, (it) => ({
                              ...it,
                              doshaNote: { ...it.doshaNote, [editLang]: e.target.value },
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-[#bdcec3] px-3 py-2 text-sm font-normal"
                        />
                      </label>

                      <label className="block text-xs font-semibold text-[#143f34]">
                        Symptoms — 1 per line ({editLang.toUpperCase()})
                        <textarea
                          rows={3}
                          value={item.symptoms.map((s) => s[editLang]).join('\n')}
                          onChange={(e) =>
                            updateItem(idx, (it) => ({
                              ...it,
                              symptoms: linesToLocArray(it.symptoms, e.target.value, editLang),
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-[#bdcec3] px-3 py-2 text-xs font-normal leading-relaxed"
                        />
                      </label>

                      <label className="block text-xs font-semibold text-[#143f34]">
                        Care Approach — 1 per line ({editLang.toUpperCase()})
                        <textarea
                          rows={3}
                          value={item.careApproach.map((s) => s[editLang]).join('\n')}
                          onChange={(e) =>
                            updateItem(idx, (it) => ({
                              ...it,
                              careApproach: linesToLocArray(it.careApproach, e.target.value, editLang),
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-[#bdcec3] px-3 py-2 text-xs font-normal leading-relaxed"
                        />
                      </label>

                      <label className="block text-xs font-semibold text-[#143f34]">
                        Helpful Foods (Pathya) — 1 per line ({editLang.toUpperCase()})
                        <textarea
                          rows={2}
                          value={item.dietTips.prefer.map((s) => s[editLang]).join('\n')}
                          onChange={(e) =>
                            updateItem(idx, (it) => ({
                              ...it,
                              dietTips: {
                                ...it.dietTips,
                                prefer: linesToLocArray(it.dietTips.prefer, e.target.value, editLang),
                              },
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-[#bdcec3] px-3 py-2 text-xs font-normal leading-relaxed"
                        />
                      </label>

                      <label className="block text-xs font-semibold text-[#143f34]">
                        Foods to Limit (Apathya) — 1 per line ({editLang.toUpperCase()})
                        <textarea
                          rows={2}
                          value={item.dietTips.avoid.map((s) => s[editLang]).join('\n')}
                          onChange={(e) =>
                            updateItem(idx, (it) => ({
                              ...it,
                              dietTips: {
                                ...it.dietTips,
                                avoid: linesToLocArray(it.dietTips.avoid, e.target.value, editLang),
                              },
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-[#bdcec3] px-3 py-2 text-xs font-normal leading-relaxed"
                        />
                      </label>

                      <label className="block text-xs font-semibold text-[#143f34] sm:col-span-2">
                        Duration Note ({editLang.toUpperCase()})
                        <input
                          type="text"
                          maxLength={200}
                          value={item.durationNote[editLang]}
                          onChange={(e) =>
                            updateItem(idx, (it) => ({
                              ...it,
                              durationNote: { ...it.durationNote, [editLang]: e.target.value },
                            }))
                          }
                          className="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-sm font-normal"
                        />
                      </label>

                      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#e3d9c3] bg-[#fbf8f0] p-3 sm:col-span-2">
                        <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#155340] bg-white px-3 text-xs font-semibold text-[#155340] hover:bg-[#e7f4ea]">
                          <Upload className="h-3.5 w-3.5" aria-hidden="true" /> Upload Image
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleImageUpload(idx, file);
                              e.target.value = '';
                            }}
                          />
                        </label>
                        <input
                          type="url"
                          placeholder="Or paste https:// image URL"
                          value={/^data:/i.test(item.image || '') ? '' : item.image || ''}
                          onChange={(e) =>
                            updateItem(idx, (it) => ({
                              ...it,
                              image: e.target.value,
                            }))
                          }
                          className="min-h-[34px] min-w-[180px] flex-1 rounded-lg border border-[#bdcec3] bg-white px-3 text-xs"
                        />
                        <select
                          aria-label="Fallback icon illustration"
                          value={item.spriteIndex ?? 0}
                          onChange={(e) =>
                            updateItem(idx, (it) => ({
                              ...it,
                              spriteIndex: Number(e.target.value),
                            }))
                          }
                          className="min-h-[34px] rounded-lg border border-[#bdcec3] bg-white px-2 text-xs"
                        >
                          {[0, 1, 2, 3, 4, 5].map((s) => (
                            <option key={s} value={s}>
                              Default Icon #{s + 1}
                            </option>
                          ))}
                        </select>
                        {item.image && (
                          <button
                            type="button"
                            onClick={() => updateItem(idx, (it) => ({ ...it, image: undefined }))}
                            className="inline-flex min-h-[34px] items-center rounded-lg border border-[#cfc6b2] bg-white px-2.5 text-xs font-semibold text-[#4f675b]"
                          >
                            Use Icon
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#155340] px-6 text-sm font-semibold text-white hover:bg-[#103e32] disabled:opacity-60"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving...' : 'Save Treatments'}
          </button>
          <span className="text-xs text-[#5a7165]">
            Updates Treatment cards, guides &amp; Booking topic dropdown live.
          </span>
        </div>
      </form>
    </div>
  );
};

// ============================================================
// GUIDE VIDEOS ADMIN EDITOR
// ============================================================
interface GuideVideosAdminEditorProps {
  guideVideos: GuideVideo[];
  treatments: TreatmentGuide[];
  hasCustomOverride: boolean;
  onGuideVideosSaved: (next: GuideVideo[], hasCustomOverride: boolean) => void;
}

export const GuideVideosAdminEditor: React.FC<GuideVideosAdminEditorProps> = ({
  guideVideos,
  treatments,
  hasCustomOverride,
  onGuideVideosSaved,
}) => {
  const [draft, setDraft] = useState<GuideVideo[]>(() => sanitizeGuideVideos(guideVideos, false));
  const [editLang, setEditLang] = useState<Lang>('gu');
  const [saving, setSaving] = useState(false);
  const [hasBackup, setHasBackup] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setDraft(sanitizeGuideVideos(guideVideos, false));
  }, [guideVideos]);

  useEffect(() => {
    let active = true;
    fetchGuideVideosBackup().then((bak) => {
      if (active) setHasBackup(Boolean(bak));
    });
    return () => {
      active = false;
    };
  }, []);

  const updateItem = (idx: number, updater: (item: GuideVideo) => GuideVideo) => {
    setDraft((prev) => prev.map((it, i) => (i === idx ? updater(it) : it)));
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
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

  const handleAdd = () => {
    if (draft.length >= 30) {
      setErrorMsg('Maximum 30 guide videos allowed.');
      return;
    }
    const newVid: GuideVideo = {
      id: `vid_${Date.now()}`,
      title: { gu: 'નવો રિવ્યૂ વિડિયો', en: 'New Review Video', hi: 'नया रिव्यू वीडियो' },
      summary: { gu: 'દર્દીનો અનુભવ વિડિયો.', en: 'Patient recovery story.', hi: 'मरीज़ का अनुभव वीडियो।' },
      duration: '0:30',
      poster: '',
      videoUrl: '',
      relatedTopicId: treatments[0]?.id || '',
      thumbPosition: 'center',
    };
    setDraft((prev) => [newVid, ...prev]);
    setStatusMsg('');
    setErrorMsg('');
  };

  const handleRemove = (idx: number) => {
    setDraft((prev) => prev.filter((_, i) => i !== idx));
  };

  const handlePosterUpload = async (idx: number, file: File) => {
    setErrorMsg('');
    try {
      const res = await compressPhotoWithStats(file, 480, 60000);
      updateItem(idx, (it) => ({ ...it, poster: res.dataUrl }));
      const fmt = res.mimeType === 'image/webp' ? 'WebP' : 'JPEG';
      setStatusMsg(
        `Poster compressed (${fmt}): ${formatSavingsLabel(res.originalBytes, res.compressedBytes)}. Click "Save Guide Videos" to publish.`
      );
    } catch {
      setErrorMsg('Could not process poster image. Use a JPG/PNG/WebP under 5MB.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      const payloadForSize = sanitizeGuideVideos(draft, true);
      if (JSON.stringify({ items: payloadForSize }).length > 850000) {
        setErrorMsg('Total videos metadata is too large. Please use HTTPS poster links or YouTube thumbnails.');
        setSaving(false);
        return;
      }
      const saved = await saveGuideVideosAdmin(draft);
      setDraft(saved);
      onGuideVideosSaved(saved, true);
      setStatusMsg('Guide Videos saved & published live!');
    } catch {
      setErrorMsg('Failed to save guide videos. Check admin access and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBackup = async () => {
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      await saveGuideVideosBackupAdmin(draft);
      setHasBackup(true);
      setStatusMsg('Guide Videos backup snapshot saved safely.');
    } catch {
      setErrorMsg('Failed to save backup snapshot.');
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreBackup = async () => {
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      const bak = await fetchGuideVideosBackup();
      if (bak) {
        setDraft(bak);
        setStatusMsg('Backup loaded into editor. Click "Save Guide Videos" to publish.');
      } else {
        setHasBackup(false);
        setErrorMsg('No backup snapshot found.');
      }
    } catch {
      setErrorMsg('Failed to load backup snapshot.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefault = async () => {
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      await resetGuideVideosToDefaultAdmin(hasCustomOverride ? guideVideos : null);
      if (hasCustomOverride) setHasBackup(true);
      const fresh = cloneDefaultGuideVideos();
      setDraft(fresh);
      onGuideVideosSaved(fresh, false);
      setStatusMsg('Restored original default Guide Videos! Previous edits were backed up.');
    } catch {
      setErrorMsg('Failed to restore original default Guide Videos.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-5">
      <SafeSnapshotBar
        title="Guide Videos — Safe Backup & Default Snapshot"
        hasCustomOverride={hasCustomOverride}
        hasBackup={hasBackup}
        saving={saving}
        statusMsg={statusMsg}
        errorMsg={errorMsg}
        onSaveBackup={handleSaveBackup}
        onExportJson={() => {
          downloadJsonFile(sanitizeGuideVideos(draft, true), `sunshine-guide-videos-${new Date().toISOString().slice(0, 10)}.json`);
          setStatusMsg('Guide Videos backup JSON downloaded.');
        }}
        onImportJson={(file) => {
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const parsed = JSON.parse(String(reader.result || '[]'));
              setDraft(sanitizeGuideVideos(parsed, false));
              setErrorMsg('');
              setStatusMsg('Guide Videos JSON loaded. Click "Save Guide Videos" to publish.');
            } catch {
              setErrorMsg('Invalid JSON backup file.');
            }
          };
          reader.readAsText(file);
        }}
        onRestoreBackup={handleRestoreBackup}
        onResetDefaultAll={handleResetDefault}
      />

      <form onSubmit={handleSave} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-lg border border-[#dfd5be] bg-[#fbf8f0] p-0.5">
            {LANG_OPTIONS.map((l) => (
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
            onClick={handleAdd}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#155340] px-3.5 text-xs font-semibold text-white hover:bg-[#103e32]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add Video
          </button>
        </div>

        <p className="rounded-xl border border-[#e3d9c3] bg-[#fcf9f2] px-3.5 py-2.5 text-xs text-[#4f675b]">
          Paste any <strong>YouTube / Shorts link</strong> or direct <strong>https:// .mp4 video URL</strong>. For YouTube links, thumbnails auto-fill if left blank.
        </p>

        <div className="space-y-3">
          {draft.length === 0 && (
            <div className="rounded-2xl border border-[#e3d9c3] bg-white p-6 text-center text-sm text-[#5a7165]">
              No videos in list. Click &quot;+ Add Video&quot; or restore original defaults.
            </div>
          )}

          {draft.map((vid, idx) => {
            const ytId = getYouTubeId(vid.videoUrl);
            const previewPoster =
              resolveVideoPoster(vid.poster, vid.id, vid.videoUrl) ||
              getYouTubeThumbUrl(vid.videoUrl) ||
              CLINIC_ASSETS.logoLight;

            return (
              <div
                key={vid.id}
                className="space-y-3 rounded-2xl border border-[#e3d9c3] bg-white p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ece5d5] pb-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={previewPoster}
                      alt={vid.title.en}
                      className={`h-14 w-12 shrink-0 rounded-lg border border-[#e3d9c3] bg-[#f3efe5] object-cover ${
                        vid.thumbPosition === 'center' ? 'object-center' : 'object-top'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-[#143f34]">
                        {idx + 1}. {vid.title[editLang] || vid.title.en}
                      </p>
                      <p className="text-[11px] text-[#5a7165]">
                        {vid.duration} · {ytId ? 'YouTube Video' : vid.videoUrl.startsWith('https://') ? 'Direct Video URL' : 'Built-in Clinic Video'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      aria-label="Move up"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cfc6b2] bg-white text-[#143f34] disabled:opacity-40"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draft.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      aria-label="Move down"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cfc6b2] bg-white text-[#143f34] disabled:opacity-40"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(idx)}
                      aria-label="Remove video"
                      className="inline-flex h-8 items-center rounded-lg border border-[#e3c8c2] bg-white px-2.5 text-xs font-semibold text-[#8f2d14] hover:bg-[#fbece7]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block text-xs font-semibold text-[#143f34] sm:col-span-2">
                    Title ({editLang.toUpperCase()})
                    <input
                      type="text"
                      maxLength={120}
                      value={vid.title[editLang]}
                      onChange={(e) =>
                        updateItem(idx, (it) => ({
                          ...it,
                          title: { ...it.title, [editLang]: e.target.value },
                        }))
                      }
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-sm font-normal"
                    />
                  </label>

                  <label className="block text-xs font-semibold text-[#143f34] sm:col-span-2">
                    Summary ({editLang.toUpperCase()})
                    <textarea
                      rows={2}
                      maxLength={280}
                      value={vid.summary[editLang]}
                      onChange={(e) =>
                        updateItem(idx, (it) => ({
                          ...it,
                          summary: { ...it.summary, [editLang]: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#bdcec3] px-3 py-2 text-sm font-normal"
                    />
                  </label>

                  <label className="block text-xs font-semibold text-[#143f34] sm:col-span-2">
                    Video URL (YouTube / Shorts / https:// .mp4)
                    <input
                      type="text"
                      placeholder="https://youtube.com/shorts/... or leave built-in video unchanged"
                      value={vid.videoUrl.startsWith('http') ? vid.videoUrl : ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateItem(idx, (it) => ({
                          ...it,
                          videoUrl: val || it.videoUrl,
                        }));
                      }}
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-xs font-normal"
                    />
                  </label>

                  <label className="block text-xs font-semibold text-[#143f34]">
                    Duration (e.g. 0:35)
                    <input
                      type="text"
                      maxLength={16}
                      value={vid.duration}
                      onChange={(e) =>
                        updateItem(idx, (it) => ({ ...it, duration: e.target.value }))
                      }
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-sm font-normal tabular-nums"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="block text-xs font-semibold text-[#143f34]">
                      Related Topic
                      <select
                        value={vid.relatedTopicId}
                        onChange={(e) =>
                          updateItem(idx, (it) => ({ ...it, relatedTopicId: e.target.value }))
                        }
                        className="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] bg-white px-2 text-xs font-normal"
                      >
                        <option value="">General</option>
                        {treatments.map((tr) => (
                          <option key={tr.id} value={tr.id}>
                            {tr.title.en}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block text-xs font-semibold text-[#143f34]">
                      Thumb Crop
                      <select
                        value={vid.thumbPosition || 'top'}
                        onChange={(e) =>
                          updateItem(idx, (it) => ({
                            ...it,
                            thumbPosition: e.target.value === 'center' ? 'center' : 'top',
                          }))
                        }
                        className="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] bg-white px-2 text-xs font-normal"
                      >
                        <option value="top">Top</option>
                        <option value="center">Center</option>
                      </select>
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#e3d9c3] bg-[#fbf8f0] p-3 sm:col-span-2">
                    <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#155340] bg-white px-3 text-xs font-semibold text-[#155340] hover:bg-[#e7f4ea]">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" /> Upload Poster
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handlePosterUpload(idx, file);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    <input
                      type="url"
                      placeholder="Or paste https:// poster URL"
                      value={/^data:/i.test(vid.poster) || vid.poster.startsWith('/assets/') || vid.poster.startsWith('./assets/') ? '' : vid.poster}
                      onChange={(e) =>
                        updateItem(idx, (it) => ({ ...it, poster: e.target.value }))
                      }
                      className="min-h-[34px] min-w-[180px] flex-1 rounded-lg border border-[#bdcec3] bg-white px-3 text-xs"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#155340] px-6 text-sm font-semibold text-white hover:bg-[#103e32] disabled:opacity-60"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving...' : 'Save Guide Videos'}
          </button>
          <span className="text-xs text-[#5a7165]">Original default videos stay untouched.</span>
        </div>
      </form>
    </div>
  );
};
