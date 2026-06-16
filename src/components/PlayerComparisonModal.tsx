import React, { useEffect } from 'react';
import { PlayerProfile, calculateOvr } from '../types';
import { X, Trophy, TrendingUp, Minus } from 'lucide-react';
import { cn } from '../lib/utils';
import html2canvas from 'html2canvas';

interface PlayerComparisonModalProps {
  player1: PlayerProfile;
  player2: PlayerProfile;
  onClose: () => void;
}

export default function PlayerComparisonModal({ player1, player2, onClose }: PlayerComparisonModalProps) {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const ovr1 = calculateOvr(player1.stats);
  const ovr2 = calculateOvr(player2.stats);

  const statsList: { key: keyof PlayerProfile['stats']; label: string }[] = [
    { key: 'pac', label: 'السرعة (PAC)' },
    { key: 'sho', label: 'التسديد (SHO)' },
    { key: 'pas', label: 'التمرير (PAS)' },
    { key: 'dri', label: 'المراوغة (DRI)' },
    { key: 'def', label: 'الدفاع (DEF)' },
    { key: 'phy', label: 'البدنية (PHY)' },
  ];

  const renderStatRow = (key: keyof PlayerProfile['stats'], label: string) => {
    const val1 = player1.stats[key];
    const val2 = player2.stats[key];
    
    let icon1, icon2;
    let color1 = 'text-white', color2 = 'text-white';
    let bg1 = 'transparent', bg2 = 'transparent';

    if (val1 > val2) {
      color1 = 'text-emerald-400 font-black relative z-10';
      bg1 = 'bg-emerald-500/10 border-emerald-500/30';
      color2 = 'text-slate-400';
    } else if (val2 > val1) {
      color2 = 'text-emerald-400 font-black relative z-10';
      bg2 = 'bg-emerald-500/10 border-emerald-500/30';
      color1 = 'text-slate-400';
    } else {
      color1 = 'text-amber-300 font-bold';
      color2 = 'text-amber-300 font-bold';
    }

    return (
      <div key={key} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors group">
        <div className={cn("w-20 sm:w-28 text-center text-xl sm:text-2xl border px-2 py-1 rounded-lg transition-colors duration-300", bg1, color1)}>
          {val1}
        </div>
        <div className="flex-1 text-center font-bold text-slate-300 text-sm sm:text-base px-2">
          {label}
        </div>
        <div className={cn("w-20 sm:w-28 text-center text-xl sm:text-2xl border px-2 py-1 rounded-lg transition-colors duration-300", bg2, color2)}>
          {val2}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6" dir="rtl">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-4xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 sm:p-8 border-b border-slate-800 relative overflow-hidden backdrop-blur-xl">
           <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 via-transparent to-amber-500/10 pointer-events-none" />
           <h2 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-amber-200 to-yellow-600 bg-clip-text text-transparent tracking-tight flex items-center gap-3 relative z-10">
             <TrendingUp className="w-8 h-8 text-amber-500" />
             مقارنة اللاعبين التفصيلية
           </h2>
           <button 
             onClick={onClose}
             className="relative z-10 p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition-colors outline-none"
             aria-label="إغلاق الشاشة"
           >
             <X className="w-6 h-6" />
           </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
          
          {/* Players Overview headers */}
          <div className="flex justify-between items-end mb-8 relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-black text-slate-800 text-6xl italic opacity-50 select-none">
              VS
            </div>

            {/* Player 1 summary */}
            <div className="flex flex-col items-center w-1/3 z-10">
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-amber-500/50 bg-slate-800 mb-4 shadow-[0_0_30px_rgba(245,158,11,0.2)]">
                 {player1.imageUrl ? (
                   <img src={player1.imageUrl} alt={player1.name} className="w-full h-full object-cover object-top" />
                 ) : (
                   <div className="w-full h-full flex items-center justify-center text-4xl text-amber-500/50 font-black">{player1.name.charAt(0)}</div>
                 )}
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white text-center uppercase tracking-widest">{player1.name}</h3>
              <div className="flex items-center gap-2 mt-2 text-amber-400 font-black text-3xl">
                <span className="text-sm font-bold text-slate-400">OVR</span>
                {ovr1}
              </div>
            </div>

            {/* Player 2 summary */}
            <div className="flex flex-col items-center w-1/3 z-10">
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-amber-500/50 bg-slate-800 mb-4 shadow-[0_0_30px_rgba(245,158,11,0.2)]">
                 {player2.imageUrl ? (
                   <img src={player2.imageUrl} alt={player2.name} className="w-full h-full object-cover object-top" />
                 ) : (
                   <div className="w-full h-full flex items-center justify-center text-4xl text-amber-500/50 font-black">{player2.name.charAt(0)}</div>
                 )}
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white text-center uppercase tracking-widest">{player2.name}</h3>
              <div className="flex items-center gap-2 mt-2 text-amber-400 font-black text-3xl">
                <span className="text-sm font-bold text-slate-400">OVR</span>
                {ovr2}
              </div>
            </div>
          </div>

          {/* Info Details Row */}
          <div className="bg-slate-800/50 rounded-2xl p-4 flex justify-between items-center mb-8 border border-slate-700/50">
             <div className="text-center w-1/3">
               <div className="text-sm text-slate-400 mb-1">المركز - السن - القدم</div>
               <div className="font-bold text-white uppercase">{player1.position} | {player1.age} | {player1.preferredFoot}</div>
             </div>
             <div className="w-px h-8 bg-slate-700"></div>
             <div className="text-center w-1/3">
               <div className="text-sm text-slate-400 mb-1">المركز - السن - القدم</div>
               <div className="font-bold text-white uppercase">{player2.position} | {player2.age} | {player2.preferredFoot}</div>
             </div>
          </div>

          {/* Stats Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-inner relative overflow-hidden">
             
             {/* Decor */}
             <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl" />
             <div className="absolute bottom-0 left-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl" />

             <div className="relative z-10 flex flex-col gap-1">
                {statsList.map(stat => renderStatRow(stat.key, stat.label))}
             </div>
             
             {/* Total Score / Summary */}
             <div className="mt-6 pt-4 border-t border-slate-800 flex justify-between items-center px-4">
                 <div className="flex-1 text-center font-bold text-slate-400">الإجمالي العام (OVR)</div>
             </div>
             <div className="flex justify-between items-center mt-2 px-2">
                 <div className={cn("w-20 sm:w-28 text-center text-3xl sm:text-4xl font-black rounded-xl py-2 shadow-inner border", ovr1 > ovr2 ? "bg-amber-500/20 text-amber-400 border-amber-500/40" : ovr1 === ovr2 ? "bg-slate-800 text-white border-slate-700" : "bg-slate-800/50 text-slate-500 border-slate-800")}>
                   {ovr1}
                   {ovr1 > ovr2 && <Trophy className="inline-block w-5 h-5 ml-2 -mt-2 text-amber-500 drop-shadow-md" />}
                 </div>
                 <div className="font-black text-slate-600 text-lg">النتيجة</div>
                 <div className={cn("w-20 sm:w-28 text-center text-3xl sm:text-4xl font-black rounded-xl py-2 shadow-inner border", ovr2 > ovr1 ? "bg-amber-500/20 text-amber-400 border-amber-500/40" : ovr1 === ovr2 ? "bg-slate-800 text-white border-slate-700" : "bg-slate-800/50 text-slate-500 border-slate-800")}>
                   {ovr2 > ovr1 && <Trophy className="inline-block w-5 h-5 mr-2 -mt-2 text-amber-500 drop-shadow-md" />}
                   {ovr2}
                 </div>
             </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
