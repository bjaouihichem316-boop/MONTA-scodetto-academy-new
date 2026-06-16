/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import FifaCard from './components/FifaCard';
import TacticalBoard from './components/TacticalBoard';
import PlayerComparisonModal from './components/PlayerComparisonModal';
import AddPlayerModal from './components/AddPlayerModal';
import AiTacticalHub from './components/AiTacticalHub';
import { PlayerProfile } from './types';
import { Scale, Check, Plus, Pencil, Trash2, AlertTriangle } from 'lucide-react';

// ── Mock Data (مُحدَّثة لتشمل الحقول الجديدة) ────────────────────────────────
const mockPlayers: PlayerProfile[] = [
  {
    id: '1',
    name: 'M. Salah',
    age: 31,
    position: 'RW',
    preferredFoot: 'يسرى',
    jerseyNumber: 11,
    height: 175,
    weight: 71,
    nationality: 'مصر',
    injuryStatus: 'سليم',
    stats: { vis: 85, dec: 88, tou: 89, pos: 90, mnt: 86, phy: 82 },
    matches: 45,
    goals: 28,
    assists: 14,
    yellowCards: 2,
    redCards: 0,
    minutesPlayed: 3870,
    statsHistory: [],
    createdAt: new Date().toISOString(),
    imageUrl: 'https://cdn.futbin.com/content/fifa24/img/players/209331.png?v=22'
  },
  {
    id: '2',
    name: 'K. De Bruyne',
    age: 32,
    position: 'CM',
    preferredFoot: 'يمنى',
    jerseyNumber: 17,
    height: 181,
    weight: 76,
    nationality: 'بلجيكا',
    injuryStatus: 'في التعافي',
    stats: { vis: 96, dec: 94, tou: 91, pos: 88, mnt: 90, phy: 78 },
    matches: 38,
    goals: 12,
    assists: 22,
    yellowCards: 4,
    redCards: 0,
    minutesPlayed: 3210,
    statsHistory: [],
    createdAt: new Date().toISOString(),
    imageUrl: 'https://cdn.futbin.com/content/fifa24/img/players/192985.png?v=22'
  },
  {
    id: '3',
    name: 'V. van Dijk',
    age: 32,
    position: 'CB',
    preferredFoot: 'يمنى',
    jerseyNumber: 4,
    height: 193,
    weight: 92,
    nationality: 'هولندا',
    injuryStatus: 'سليم',
    stats: { vis: 80, dec: 88, tou: 78, pos: 92, mnt: 90, phy: 89 },
    matches: 42,
    goals: 5,
    assists: 3,
    yellowCards: 6,
    redCards: 1,
    minutesPlayed: 3690,
    statsHistory: [],
    createdAt: new Date().toISOString(),
    imageUrl: 'https://cdn.futbin.com/content/fifa24/img/players/203376.png?v=22'
  }
];

// ── Confirm Delete Modal ──────────────────────────────────────────────────────
function ConfirmDeleteModal({ playerName, onConfirm, onClose }: {
  playerName: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" dir="rtl">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-slate-900 border border-red-500/30 rounded-2xl p-6 shadow-2xl flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/30">
            <AlertTriangle className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white">حذف اللاعب</h3>
            <p className="text-slate-400 text-sm font-bold mt-0.5">سيتم حذف <span className="text-red-400">{playerName}</span> نهائياً.</p>
          </div>
        </div>
        <div className="flex gap-3 justify-end mt-2">
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors font-bold text-sm">
            إلغاء
          </button>
          <button
            onClick={onConfirm}
            className="px-6 py-2 rounded-xl bg-red-500 hover:bg-red-400 text-white font-black transition-colors text-sm"
          >
            حذف نهائياً
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [players, setPlayers]                 = useState<PlayerProfile[]>([]);
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<string[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [isAddPlayerModalOpen, setIsAddPlayerModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer]     = useState<PlayerProfile | undefined>(undefined);
  const [deletingPlayer, setDeletingPlayer]   = useState<PlayerProfile | undefined>(undefined);

  // ── Load from localStorage ──────────────────────────────────────────────
  useEffect(() => {
    const savedPlayers = localStorage.getItem('coach_players_data_v2');
    if (savedPlayers) {
      try {
        setPlayers(JSON.parse(savedPlayers));
      } catch (e) {
        seedMockData();
      }
    } else {
      seedMockData();
    }
  }, []);

  const seedMockData = () => {
    setPlayers(mockPlayers);
    localStorage.setItem('coach_players_data_v2', JSON.stringify(mockPlayers));
  };

  const persistPlayers = (updated: PlayerProfile[]) => {
    setPlayers(updated);
    localStorage.setItem('coach_players_data_v2', JSON.stringify(updated));
  };

  // ── CRUD ────────────────────────────────────────────────────────────────
  const handleAddPlayer = (newPlayer: PlayerProfile) => {
    if (editingPlayer) {
      // وضع التعديل
      const updated = players.map(p => p.id === newPlayer.id ? newPlayer : p);
      persistPlayers(updated);
      setEditingPlayer(undefined);
    } else {
      // إضافة جديد
      persistPlayers([...players, newPlayer]);
    }
  };

  const handleEditPlayer = (player: PlayerProfile) => {
    setEditingPlayer(player);
    setIsAddPlayerModalOpen(true);
  };

  const handleDeletePlayer = (player: PlayerProfile) => {
    setDeletingPlayer(player);
  };

  const confirmDelete = () => {
    if (!deletingPlayer) return;
    const updated = players.filter(p => p.id !== deletingPlayer.id);
    persistPlayers(updated);
    setSelectedPlayerIds(prev => prev.filter(id => id !== deletingPlayer.id));
    setDeletingPlayer(undefined);
  };

  const handleCloseModal = () => {
    setIsAddPlayerModalOpen(false);
    setEditingPlayer(undefined);
  };

  // ── Selection & Comparison ──────────────────────────────────────────────
  const togglePlayerSelection = (id: string) => {
    setSelectedPlayerIds(prev => {
      if (prev.includes(id)) return prev.filter(pId => pId !== id);
      if (prev.length < 2) return [...prev, id];
      return [prev[1], id];
    });
  };

  const player1 = players.find(p => p.id === selectedPlayerIds[0]);
  const player2 = players.find(p => p.id === selectedPlayerIds[1]);

  // ── Injury status badge ─────────────────────────────────────────────────
  const getInjuryBadge = (status: PlayerProfile['injuryStatus']) => {
    const map = {
      'سليم':       { cls: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30', dot: 'bg-emerald-400' },
      'مصاب':       { cls: 'bg-red-500/10 text-red-400 border-red-500/30',             dot: 'bg-red-400' },
      'في التعافي': { cls: 'bg-amber-500/10 text-amber-400 border-amber-500/30',       dot: 'bg-amber-400' },
      'معلق':       { cls: 'bg-orange-500/10 text-orange-400 border-orange-500/30',    dot: 'bg-orange-400' },
    };
    const s = map[status] ?? map['سليم'];
    return (
      <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border ${s.cls}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
        {status}
      </span>
    );
  };

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen relative p-6 md:p-8 font-arabic" dir="rtl">
      {/* Background */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-[#0f172a] to-black -z-10" />

      {/* Header */}
      <header className="max-w-6xl mx-auto mb-10 flex flex-col md:flex-row justify-between items-center gap-5">
        <div>
          <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-amber-200 to-yellow-600 bg-clip-text text-transparent tracking-tight leading-normal text-center md:text-right">
            لوحة تحليل أداء الفريق
          </h1>
          <p className="mt-3 text-slate-400 text-base text-center md:text-right">
            منصة المدرب الشاملة · بطاقات FIFA · السبورة التكتيكية · المستشار الذكي
          </p>
        </div>
        <button
          onClick={() => { setEditingPlayer(undefined); setIsAddPlayerModalOpen(true); }}
          className="flex items-center gap-2 px-6 py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-black rounded-2xl transition-all shadow-[0_10px_20px_rgba(16,185,129,0.2)] hover:shadow-[0_10px_30px_rgba(16,185,129,0.4)] hover:-translate-y-1 shrink-0"
        >
          <Plus className="w-5 h-5" />
          <span>إضافة لاعب</span>
        </button>
      </header>

      <main className="max-w-6xl mx-auto flex flex-col gap-12">

        {/* ── قسم بطاقات اللاعبين ──────────────────────────────────────── */}
        <section className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 md:p-10 shadow-2xl">
          <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
            <h2 className="text-2xl font-black text-white text-center md:text-right">
              قائمة الفريق
              <span className="mr-3 text-base font-bold text-slate-400">({players.length} لاعب)</span>
            </h2>
            {selectedPlayerIds.length > 0 && (
              <button
                onClick={() => selectedPlayerIds.length === 2 && setIsCompareModalOpen(true)}
                disabled={selectedPlayerIds.length < 2}
                className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_5px_15px_rgba(245,158,11,0.2)]"
              >
                <Scale className="w-5 h-5" />
                {selectedPlayerIds.length === 2 ? 'مقارنة اللاعبين' : 'اختر لاعباً آخر'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 justify-items-center">
            {players.map(player => {
              const isSelected = selectedPlayerIds.includes(player.id);
              return (
                <div key={player.id} className="flex flex-col items-center gap-3 w-full">
                  {/* Injury Badge */}
                  <div className="self-center">
                    {getInjuryBadge(player.injuryStatus)}
                  </div>

                  <FifaCard player={player} />

                  {/* Action Buttons Row */}
                  <div className="flex gap-2 w-[300px]">
                    {/* Compare */}
                    <button
                      onClick={() => togglePlayerSelection(player.id)}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-bold transition-all text-sm ${
                        isSelected
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
                      }`}
                    >
                      {isSelected ? <><Check className="w-4 h-4" />تم الاختيار</> : <><Scale className="w-4 h-4" />مقارنة</>}
                    </button>

                    {/* Edit */}
                    <button
                      onClick={() => handleEditPlayer(player)}
                      className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl font-bold bg-slate-800 text-indigo-400 hover:bg-indigo-500/20 border border-slate-700 hover:border-indigo-500/40 transition-all text-sm"
                      title="تعديل بيانات اللاعب"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => handleDeletePlayer(player)}
                      className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl font-bold bg-slate-800 text-red-400 hover:bg-red-500/20 border border-slate-700 hover:border-red-500/40 transition-all text-sm"
                      title="حذف اللاعب"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}

            {players.length === 0 && (
              <div className="col-span-full py-16 text-center text-slate-500">
                <div className="text-6xl mb-4">⚽</div>
                <p className="text-xl font-bold mb-2">لا يوجد لاعبون في الفريق</p>
                <p className="text-sm">اضغط على "إضافة لاعب" للبدء</p>
              </div>
            )}
          </div>
        </section>

        {/* ── السبورة التكتيكية ────────────────────────────────────────── */}
        <section className="flex flex-col gap-6">
          <h2 className="text-2xl font-black text-white px-2 text-center md:text-right">
            السبورة التكتيكية التفاعلية
          </h2>
          <TacticalBoard availablePlayers={players} />
        </section>

        {/* ── المستشار الذكي ───────────────────────────────────────────── */}
        <section className="flex flex-col gap-6 mb-12">
          <h2 className="text-2xl font-black text-white px-2 text-center md:text-right">
            المستشار التكتيكي (AI Hub)
          </h2>
          <AiTacticalHub players={players} />
        </section>
      </main>

      <footer className="text-center mt-12 pb-8 text-slate-600 text-sm">
        نظام الإدارة الرياضية &copy; {new Date().getFullYear()}
      </footer>

      {/* ── Modals ────────────────────────────────────────────────────── */}
      {isCompareModalOpen && player1 && player2 && (
        <PlayerComparisonModal
          player1={player1}
          player2={player2}
          onClose={() => setIsCompareModalOpen(false)}
        />
      )}

      <AddPlayerModal
        isOpen={isAddPlayerModalOpen}
        onClose={handleCloseModal}
        onAdd={handleAddPlayer}
        editPlayer={editingPlayer}
      />

      {deletingPlayer && (
        <ConfirmDeleteModal
          playerName={deletingPlayer.name}
          onConfirm={confirmDelete}
          onClose={() => setDeletingPlayer(undefined)}
        />
      )}
    </div>
  );
}
