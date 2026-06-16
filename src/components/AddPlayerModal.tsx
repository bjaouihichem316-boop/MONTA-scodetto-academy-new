import React, { useState, useRef, useEffect } from 'react';
import { X, Upload, Plus, AlertTriangle, Heart, Activity } from 'lucide-react';
import { PlayerProfile, PreferredFoot, InjuryStatus, createDefaultPlayer } from '../types';

interface AddPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (player: PlayerProfile) => void;
  editPlayer?: PlayerProfile; // إذا وُجد → وضع التعديل
}

const POSITIONS = ['GK', 'LB', 'CB', 'RB', 'LWB', 'RWB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'SS', 'ST', 'CF'];

const INJURY_STATUS_OPTIONS: { value: InjuryStatus; label: string; color: string }[] = [
  { value: 'سليم',       label: '✅ سليم',       color: 'border-emerald-500 bg-emerald-500/10 text-emerald-400' },
  { value: 'مصاب',       label: '🚑 مصاب',       color: 'border-red-500 bg-red-500/10 text-red-400' },
  { value: 'في التعافي', label: '⚕️ في التعافي', color: 'border-amber-500 bg-amber-500/10 text-amber-400' },
  { value: 'معلق',       label: '🟥 معلق',       color: 'border-orange-500 bg-orange-500/10 text-orange-400' },
];

const AddPlayerModal: React.FC<AddPlayerModalProps> = ({ isOpen, onClose, onAdd, editPlayer }) => {
  const isEdit = Boolean(editPlayer);
  const defaults = createDefaultPlayer();

  const [name, setName]               = useState(editPlayer?.name ?? '');
  const [age, setAge]                 = useState<number>(editPlayer?.age ?? 20);
  const [position, setPosition]       = useState(editPlayer?.position ?? 'ST');
  const [preferredFoot, setPreferredFoot] = useState<PreferredFoot>(editPlayer?.preferredFoot ?? 'يمنى');
  const [jerseyNumber, setJerseyNumber]   = useState<number | ''>(editPlayer?.jerseyNumber ?? '');
  const [height, setHeight]           = useState<number | ''>(editPlayer?.height ?? '');
  const [weight, setWeight]           = useState<number | ''>(editPlayer?.weight ?? '');
  const [nationality, setNationality] = useState(editPlayer?.nationality ?? '');
  const [injuryStatus, setInjuryStatus] = useState<InjuryStatus>(editPlayer?.injuryStatus ?? 'سليم');
  const [playerNotes, setPlayerNotes] = useState(editPlayer?.playerNotes ?? '');

  const [instagram, setInstagram]     = useState(editPlayer?.instagram ?? '');
  const [facebook, setFacebook]       = useState(editPlayer?.facebook ?? '');

  const [matches, setMatches]         = useState<number>(editPlayer?.matches ?? 0);
  const [goals, setGoals]             = useState<number>(editPlayer?.goals ?? 0);
  const [assists, setAssists]         = useState<number>(editPlayer?.assists ?? 0);
  const [yellowCards, setYellowCards] = useState<number>(editPlayer?.yellowCards ?? 0);
  const [redCards, setRedCards]       = useState<number>(editPlayer?.redCards ?? 0);
  const [minutesPlayed, setMinutesPlayed] = useState<number>(editPlayer?.minutesPlayed ?? 0);

  const [vis, setVis] = useState<number>(editPlayer?.stats.vis ?? 50);
  const [dec, setDec] = useState<number>(editPlayer?.stats.dec ?? 50);
  const [tou, setTou] = useState<number>(editPlayer?.stats.tou ?? 50);
  const [pos, setPos] = useState<number>(editPlayer?.stats.pos ?? 50);
  const [mnt, setMnt] = useState<number>(editPlayer?.stats.mnt ?? 50);
  const [phy, setPhy] = useState<number>(editPlayer?.stats.phy ?? 50);

  const [imageUrl, setImageUrl]       = useState<string>(editPlayer?.imageUrl ?? '');
  const [activeTab, setActiveTab]     = useState<'basic' | 'stats' | 'perf'>('basic');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── إعادة ضبط الحقول عند تغيير editPlayer (تعديل لاعبَين مختلفَين متتالياً) ──
  useEffect(() => {
    if (!isOpen) return;
    setName(editPlayer?.name ?? '');
    setAge(editPlayer?.age ?? 20);
    setPosition(editPlayer?.position ?? 'ST');
    setPreferredFoot(editPlayer?.preferredFoot ?? 'يمنى');
    setJerseyNumber(editPlayer?.jerseyNumber ?? '');
    setHeight(editPlayer?.height ?? '');
    setWeight(editPlayer?.weight ?? '');
    setNationality(editPlayer?.nationality ?? '');
    setInjuryStatus(editPlayer?.injuryStatus ?? 'سليم');
    setPlayerNotes(editPlayer?.playerNotes ?? '');
    setInstagram(editPlayer?.instagram ?? '');
    setFacebook(editPlayer?.facebook ?? '');
    setMatches(editPlayer?.matches ?? 0);
    setGoals(editPlayer?.goals ?? 0);
    setAssists(editPlayer?.assists ?? 0);
    setYellowCards(editPlayer?.yellowCards ?? 0);
    setRedCards(editPlayer?.redCards ?? 0);
    setMinutesPlayed(editPlayer?.minutesPlayed ?? 0);
    setVis(editPlayer?.stats.vis ?? 50);
    setDec(editPlayer?.stats.dec ?? 50);
    setTou(editPlayer?.stats.tou ?? 50);
    setPos(editPlayer?.stats.pos ?? 50);
    setMnt(editPlayer?.stats.mnt ?? 50);
    setPhy(editPlayer?.stats.phy ?? 50);
    setImageUrl(editPlayer?.imageUrl ?? '');
    setActiveTab('basic');
  }, [editPlayer, isOpen]);

  if (!isOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setImageUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newPlayer: PlayerProfile = {
      id: editPlayer?.id ?? Date.now().toString(),
      name,
      age,
      position,
      preferredFoot,
      jerseyNumber: jerseyNumber === '' ? undefined : Number(jerseyNumber),
      height: height === '' ? undefined : Number(height),
      weight: weight === '' ? undefined : Number(weight),
      nationality: nationality || undefined,
      injuryStatus,
      playerNotes: playerNotes || undefined,
      instagram: instagram || undefined,
      facebook: facebook || undefined,
      matches,
      goals,
      assists,
      yellowCards,
      redCards,
      minutesPlayed,
      imageUrl: imageUrl || undefined,
      stats: { vis, dec, tou, pos, mnt, phy },
      statsHistory: editPlayer?.statsHistory ?? [],
      createdAt: editPlayer?.createdAt ?? new Date().toISOString(),
    };
    onAdd(newPlayer);
    onClose();
  };

  const inputClass = "w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-bold text-sm";
  const labelClass = "block text-xs font-bold text-slate-400 mb-1.5";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" dir="rtl">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">

        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-slate-800 shrink-0">
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Plus className="w-5 h-5 text-emerald-500" />
            {isEdit ? 'تعديل بيانات اللاعب' : 'إضافة لاعب جديد'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-800 shrink-0">
          {[
            { id: 'basic', label: '👤 البيانات الأساسية' },
            { id: 'stats', label: '⚡ الطاقات الفنية' },
            { id: 'perf',  label: '📊 إحصائيات الأداء' },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-3 text-sm font-bold transition-colors ${activeTab === tab.id ? 'text-amber-400 border-b-2 border-amber-400' : 'text-slate-500 hover:text-slate-300'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Form Body */}
        <div className="overflow-y-auto flex-1">
          <form id="add-player-form" onSubmit={handleSubmit} className="p-6 space-y-6">

            {/* ── تاب البيانات الأساسية ── */}
            {activeTab === 'basic' && (
              <div className="space-y-5">
                {/* الصورة */}
                <div className="flex gap-6 items-start">
                  <div className="shrink-0">
                    <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="w-28 h-28 rounded-full border-4 border-dashed border-slate-700 bg-slate-800 flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500 hover:bg-slate-800/80 transition-all overflow-hidden relative group"
                    >
                      {imageUrl
                        ? <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                        : <>
                            <Upload className="w-7 h-7 text-slate-500 mb-1 group-hover:text-emerald-500 transition-colors" />
                            <span className="text-slate-400 text-xs font-bold group-hover:text-emerald-500">صورة</span>
                          </>
                      }
                    </div>
                    <p className="text-[10px] text-slate-500 mt-2 text-center font-bold max-w-[112px]">PNG بخلفية شفافة أفضل</p>
                  </div>

                  <div className="flex-1 grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className={labelClass}>اسم اللاعب *</label>
                      <input required type="text" value={name} onChange={e => setName(e.target.value)} className={inputClass} placeholder="مثال: Salah, رياض محرز..." />
                    </div>
                    <div>
                      <label className={labelClass}>المركز *</label>
                      <select value={position} onChange={e => setPosition(e.target.value)} className={inputClass}>
                        {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>رقم القميص</label>
                      <input type="number" min="1" max="99" value={jerseyNumber} onChange={e => setJerseyNumber(e.target.value === '' ? '' : Number(e.target.value))} className={inputClass} placeholder="مثال: 10" />
                    </div>
                    <div>
                      <label className={labelClass}>السن</label>
                      <input required type="number" min="14" max="50" value={age} onChange={e => setAge(Number(e.target.value))} className={inputClass} />
                    </div>
                    <div>
                      <label className={labelClass}>الجنسية</label>
                      <input type="text" value={nationality} onChange={e => setNationality(e.target.value)} className={inputClass} placeholder="مثال: الجزائر" />
                    </div>
                  </div>
                </div>

                {/* القدم والطول والوزن */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-3 md:col-span-1">
                    <label className={labelClass}>القدم المفضلة</label>
                    <select value={preferredFoot} onChange={e => setPreferredFoot(e.target.value as PreferredFoot)} className={inputClass}>
                      <option value="يمنى">يمنى</option>
                      <option value="يسرى">يسرى</option>
                      <option value="كلتا القدمين">كلتا القدمين</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>الطول (سم)</label>
                    <input type="number" min="140" max="220" value={height} onChange={e => setHeight(e.target.value === '' ? '' : Number(e.target.value))} className={inputClass} placeholder="مثال: 182" />
                  </div>
                  <div>
                    <label className={labelClass}>الوزن (كغ)</label>
                    <input type="number" min="40" max="130" value={weight} onChange={e => setWeight(e.target.value === '' ? '' : Number(e.target.value))} className={inputClass} placeholder="مثال: 76" />
                  </div>
                </div>

                {/* حالة اللاعب */}
                <div>
                  <label className={labelClass + " flex items-center gap-1.5"}><Activity className="w-3.5 h-3.5" /> حالة اللاعب</label>
                  <div className="flex flex-wrap gap-2">
                    {INJURY_STATUS_OPTIONS.map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setInjuryStatus(opt.value)}
                        className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${injuryStatus === opt.value ? opt.color : 'border-slate-700 text-slate-400 hover:border-slate-500'}`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* ملاحظات المدرب */}
                <div>
                  <label className={labelClass}>ملاحظات المدرب الخاصة</label>
                  <textarea
                    value={playerNotes}
                    onChange={e => setPlayerNotes(e.target.value)}
                    rows={3}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-amber-500 transition-all font-bold text-sm resize-none"
                    placeholder="نقاط القوة، نقاط الضعف، توجيهات تدريبية خاصة..."
                  />
                </div>

                {/* روابط التواصل */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-800/40 p-4 rounded-2xl border border-slate-800">
                  <div>
                    <label className={labelClass}>رابط إنستغرام</label>
                    <input type="url" value={instagram} onChange={e => setInstagram(e.target.value)} className={inputClass} placeholder="https://instagram.com/..." dir="ltr" />
                  </div>
                  <div>
                    <label className={labelClass}>رابط فيسبوك</label>
                    <input type="url" value={facebook} onChange={e => setFacebook(e.target.value)} className={inputClass} placeholder="https://facebook.com/..." dir="ltr" />
                  </div>
                </div>
              </div>
            )}

            {/* ── تاب الطاقات الفنية ── */}
            {activeTab === 'stats' && (
              <div className="space-y-5">
                <p className="text-slate-400 text-sm font-bold">قيّم مهارات اللاعب من 1 إلى 99. هذه القيم تُحدد المعدل الإجمالي (OVR) وتظهر في بطاقة FIFA.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {([
                    { label: 'الرؤية الملعبية (VIS)',          value: vis, set: setVis },
                    { label: 'اتخاذ القرار (DEC)',              value: dec, set: setDec },
                    { label: 'الملامسة الأولى (TOU)',           value: tou, set: setTou },
                    { label: 'الذكاء الموضعي (POS)',            value: pos, set: setPos },
                    { label: 'الجودة الذهنية (MNT)',            value: mnt, set: setMnt },
                    { label: 'البدنية والسرعة الإدراكية (PHY)', value: phy, set: setPhy },
                  ] as { label: string; value: number; set: (v: number) => void }[]).map(stat => (
                    <div key={stat.label}>
                      <label className="flex justify-between text-sm font-bold text-slate-400 mb-2">
                        <span>{stat.label}</span>
                        <span className={`font-black ${stat.value >= 80 ? 'text-emerald-400' : stat.value >= 60 ? 'text-amber-400' : 'text-red-400'}`}>{stat.value}</span>
                      </label>
                      <input
                        type="range" min="1" max="99" value={stat.value}
                        onChange={e => stat.set(Number(e.target.value))}
                        className="w-full accent-emerald-500 cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] text-slate-600 mt-1 font-bold">
                        <span>1</span><span>50</span><span>99</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700 text-center">
                  <span className="text-slate-400 font-bold text-sm">المعدل الإجمالي المحسوب: </span>
                  <span className={`text-3xl font-black ml-2 ${Math.round((vis+dec+tou+pos+mnt+phy)/6) >= 80 ? 'text-emerald-400' : Math.round((vis+dec+tou+pos+mnt+phy)/6) >= 60 ? 'text-amber-400' : 'text-red-400'}`}>
                    {Math.round((vis+dec+tou+pos+mnt+phy)/6)}
                  </span>
                </div>
              </div>
            )}

            {/* ── تاب إحصائيات الأداء ── */}
            {activeTab === 'perf' && (
              <div className="space-y-5">
                <p className="text-slate-400 text-sm font-bold">إحصائيات الموسم الحالي. هذه البيانات تظهر في بطاقة اللاعب وتُستخدم من المساعد الذكي لتقديم توصيات مخصصة.</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {([
                    { label: 'المباريات',         value: matches,       set: setMatches,       icon: '🏟️' },
                    { label: 'الأهداف',           value: goals,         set: setGoals,         icon: '⚽' },
                    { label: 'التمريرات الحاسمة', value: assists,       set: setAssists,       icon: '🎯' },
                    { label: 'دقائق اللعب',       value: minutesPlayed, set: setMinutesPlayed, icon: '⏱️' },
                    { label: 'البطاقات الصفراء',  value: yellowCards,   set: setYellowCards,   icon: '🟨' },
                    { label: 'البطاقات الحمراء',  value: redCards,      set: setRedCards,      icon: '🟥' },
                  ] as { label: string; value: number; set: (v: number) => void; icon: string }[]).map(stat => (
                    <div key={stat.label}>
                      <label className="block text-xs font-bold text-slate-400 mb-1.5">
                        {stat.icon} {stat.label}
                      </label>
                      <input
                        type="number" min="0" max="9999" value={stat.value}
                        onChange={e => stat.set(Number(e.target.value))}
                        className={inputClass}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

          </form>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-slate-800 bg-slate-900/80 flex justify-between items-center gap-4 shrink-0">
          <div className="text-xs text-slate-500 font-bold">
            {activeTab !== 'perf' && <span>التالي: {activeTab === 'basic' ? '⚡ الطاقات الفنية' : '📊 إحصائيات الأداء'}</span>}
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl font-bold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors text-sm">
              إلغاء
            </button>
            {activeTab !== 'perf' ? (
              <button
                type="button"
                onClick={() => setActiveTab(activeTab === 'basic' ? 'stats' : 'perf')}
                className="px-6 py-2.5 rounded-xl font-black text-slate-900 bg-amber-500 hover:bg-amber-400 transition-colors text-sm"
              >
                التالي ←
              </button>
            ) : (
              <button type="submit" form="add-player-form" className="px-8 py-2.5 rounded-xl font-black text-slate-900 bg-emerald-500 hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20 text-sm">
                {isEdit ? 'حفظ التعديلات ✓' : 'إضافة اللاعب ✓'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddPlayerModal;
