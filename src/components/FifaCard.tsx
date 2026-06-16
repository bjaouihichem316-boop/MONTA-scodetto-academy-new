import React, { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Download, Loader2, Instagram, Facebook } from 'lucide-react';
import { PlayerProfile, calculateOvr } from '../types';
import { cn } from '../lib/utils';

interface FifaCardProps {
  player: PlayerProfile;
  className?: string;
}

const FifaCard: React.FC<FifaCardProps> = ({ player, className }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const ovr = Math.round(
    ((player.stats.vis ?? (player.stats as any).pac ?? 50) +
     (player.stats.dec ?? (player.stats as any).dri ?? 50) +
     (player.stats.tou ?? (player.stats as any).sho ?? 50) +
     (player.stats.pos ?? (player.stats as any).def ?? 50) +
     (player.stats.mnt ?? (player.stats as any).pas ?? 50) +
     (player.stats.phy ?? 50)) / 6
  );

  const handleExport = async () => {
    if (!cardRef.current) return;
    try {
      setIsExporting(true);
      
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 3, // دقة تصدير فائقة
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left',
        }
      });
      
      const link = document.createElement('a');
      link.download = `${player.name.replace(/\s+/g, '_')}_OVR_${ovr}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('فشل في تصدير الصورة:', error);
      alert('حدث خطأ أثناء حفظ البطاقة.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className={cn("flex flex-col items-center gap-6", className)} dir="ltr">
      {/* 
        حاوية البطاقة الرئيسية
        إطار خارجي مع ظل قوي جداً وإحساس بالعمق
      */}
      <div
        ref={cardRef}
        className="fifa-card-container w-[300px] h-[460px] rounded-t-[2.5rem] rounded-b-[3.5rem] relative overflow-hidden bg-gradient-to-br from-[#ffe066] via-[#d4af37] to-[#aa7c11] p-[4px] shadow-[0_25px_50px_-10px_rgba(0,0,0,0.8)] hover:shadow-[0_0_40px_rgba(255,224,102,0.5)] hover:-translate-y-2 transition-all duration-300 ease-in-out font-sans group select-none flex flex-col"
      >
        {/* الطبقة الداخلية المتدرجة (تدرج ذهبي عميق وناعم) */}
        <div className="w-full h-full bg-gradient-to-br from-[#e8c35f] via-[#c29b27] to-[#8c6710] rounded-t-[2.3rem] rounded-b-[3.3rem] relative overflow-hidden flex flex-col justify-between">
          
          {/* تأثير الإضاءة والنقشة الهندسية (الطبقة العلوية للخلفية) */}
          <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(0,0,0,0.03)_25%,transparent_25%,transparent_50%,rgba(0,0,0,0.03)_50%,rgba(0,0,0,0.03)_75%,transparent_75%,transparent)] bg-[length:16px_16px] pointer-events-none mix-blend-overlay opacity-60"></div>
          
          {/* إضاءة جانبية لتعزيز الشعور بتجسيم الكارت */}
          <div className="absolute top-[-15%] left-[-15%] w-[120%] h-[50%] bg-gradient-to-br from-white/30 to-transparent blur-[40px] pointer-events-none"></div>

          {/* القسم العلوي: الاوفرال، المركز والصورة */}
          <div className="flex px-6 pt-10 pb-0 relative z-10 w-full justify-between items-start">
            {/* اليسار: OVR & POS */}
            <div className="flex flex-col items-center justify-start w-[80px]">
              <span className="text-[4rem] font-black text-[#1c1400] drop-shadow-[0_2px_2px_rgba(255,255,255,0.4)] tracking-tighter leading-none">
                {ovr}
              </span>
              <span className="text-[1.35rem] font-black uppercase mt-1 text-[#2d2100]">
                {player.position}
              </span>
              <div className="w-10 h-[3px] bg-[#1c1400]/60 mt-2 mb-1 rounded-full"></div>
            </div>

            {/* اليمين: الصورة الشخصية (مساحة دائرية واضحة ومستقلة) */}
            <div className="flex flex-col items-center relative pl-2 w-[140px]">
              <div className="w-[124px] h-[124px] rounded-full overflow-hidden border-[4px] border-[#ffe066] bg-gradient-to-b from-[#8c6710] to-[#4a3600] flex items-center justify-center relative shadow-[0_10px_20px_rgba(0,0,0,0.5)]">
                {player.imageUrl ? (
                  <img 
                    src={player.imageUrl} 
                    alt={player.name} 
                    className="w-[115%] h-[115%] object-cover object-top"
                    crossOrigin="anonymous"
                  />
                ) : (
                  <span className="text-6xl text-[#ffe066] font-black uppercase opacity-40">
                    {player.name.charAt(0)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* اسم اللاعب - في سطر منفصل كلياً لضمان عدم التداخل */}
          <div className="relative z-10 px-4 mt-4 flex flex-col items-center w-full">
            <h2 className="text-[1.8rem] font-black text-[#1c1400] uppercase tracking-[0.1em] drop-shadow-[0_1px_1px_rgba(255,255,255,0.5)] truncate w-full leading-tight text-center">
              {player.name}
            </h2>
            {/* Social Icons */}
            {(player.instagram || player.facebook) && (
              <div className="flex gap-3 mt-1 opacity-60 hover:opacity-100 transition-opacity z-20">
                {player.instagram && (
                  <a href={player.instagram} target="_blank" rel="noopener noreferrer" className="text-[#1c1400] hover:text-[#d4af37] transition-colors" title="Instagram">
                    <Instagram className="w-5 h-5 drop-shadow-md" />
                  </a>
                )}
                {player.facebook && (
                  <a href={player.facebook} target="_blank" rel="noopener noreferrer" className="text-[#1c1400] hover:text-[#d4af37] transition-colors" title="Facebook">
                    <Facebook className="w-5 h-5 drop-shadow-md" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* الحاوية السفلية (داكنة شفافة لإبراز الطاقات عصرية جداً) */}
          <div className="relative z-10 bg-[#1c1400]/85 backdrop-blur-xl mx-4 mb-4 mt-auto rounded-[1.5rem] p-4 border border-[#ffe066]/20 shadow-[0_10px_30px_rgba(0,0,0,0.6)]">
            {/* شبكة الطاقات */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-[1.1rem]">
              {/* VIS */}
              <div className="flex justify-between items-center pl-1 pr-3">
                <span className="font-black text-[#ffe066] w-9 text-right drop-shadow-[0_1px_2px_rgba(0,0,0,1)] text-xl leading-none">{player.stats.vis}</span>
                <span className="font-bold text-white flex-1 text-left pl-3 opacity-95">VIS</span>
              </div>
              {/* DEC */}
              <div className="flex justify-between items-center pl-1 pr-3">
                <span className="font-black text-[#ffe066] w-9 text-right drop-shadow-[0_1px_2px_rgba(0,0,0,1)] text-xl leading-none">{player.stats.dec}</span>
                <span className="font-bold text-white flex-1 text-left pl-3 opacity-95">DEC</span>
              </div>
              
              {/* TOU */}
              <div className="flex justify-between items-center pl-1 pr-3">
                <span className="font-black text-[#ffe066] w-9 text-right drop-shadow-[0_1px_2px_rgba(0,0,0,1)] text-xl leading-none">{player.stats.tou}</span>
                <span className="font-bold text-white flex-1 text-left pl-3 opacity-95">TOU</span>
              </div>
              {/* POS */}
              <div className="flex justify-between items-center pl-1 pr-3">
                <span className="font-black text-[#ffe066] w-9 text-right drop-shadow-[0_1px_2px_rgba(0,0,0,1)] text-xl leading-none">{player.stats.pos}</span>
                <span className="font-bold text-white flex-1 text-left pl-3 opacity-95">POS</span>
              </div>

              {/* MNT */}
              <div className="flex justify-between items-center pl-1 pr-3">
                <span className="font-black text-[#ffe066] w-9 text-right drop-shadow-[0_1px_2px_rgba(0,0,0,1)] text-xl leading-none">{player.stats.mnt}</span>
                <span className="font-bold text-white flex-1 text-left pl-3 opacity-95">MNT</span>
              </div>
              {/* PHY */}
              <div className="flex justify-between items-center pl-1 pr-3">
                <span className="font-black text-[#ffe066] w-9 text-right drop-shadow-[0_1px_2px_rgba(0,0,0,1)] text-xl leading-none">{player.stats.phy}</span>
                <span className="font-bold text-white flex-1 text-left pl-3 opacity-95">PHY</span>
              </div>
            </div>

            {/* خط فاصل */}
            <div className="w-[80%] h-px bg-gradient-to-r from-transparent via-[#ffe066]/30 to-transparent mx-auto mt-4 mb-3"></div>

            {/* بيانات إضافية */}
            <div className="flex justify-center items-center gap-4 text-xs font-bold text-[#ffe066] opacity-90" dir="rtl">
              <span className="tracking-wide">السن: {player.age}</span>
              <div className="w-[1.5px] h-3 bg-[#ffe066]/30"></div>
              <span className="tracking-wide">القدم: {player.preferredFoot}</span>
            </div>
            
            {/* إحصائيات الأداء */}
            <div className="flex justify-center items-center gap-4 text-xs font-bold text-white mt-2" dir="rtl">
              <div className="flex flex-col items-center">
                <span className="text-[#ffe066]/70 text-[10px]">المباريات</span>
                <span className="text-sm">{player.matches || 0}</span>
              </div>
              <div className="w-[1.5px] h-6 bg-[#ffe066]/30"></div>
              <div className="flex flex-col items-center">
                <span className="text-[#ffe066]/70 text-[10px]">الأهداف</span>
                <span className="text-sm">{player.goals || 0}</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* زر التصدير (لون أصفر ساطع ومشرق يتماشى مع البطولة) */}
      <button
        onClick={handleExport}
        disabled={isExporting}
        dir="rtl"
        className="flex items-center gap-3 px-6 py-3.5 bg-yellow-400 hover:bg-yellow-300 text-yellow-950 font-black border-2 border-yellow-500/50 rounded-2xl transition-all shadow-[0_10px_20px_rgba(250,204,21,0.2)] hover:shadow-[0_10px_25px_rgba(250,204,21,0.4)] hover:-translate-y-0.5 active:scale-95 disabled:opacity-70 disabled:pointer-events-none group w-[300px] justify-center outline-none"
      >
        {isExporting ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <Download className="w-5 h-5 group-hover:-translate-y-1 transition-transform" />
        )}
        <span className="tracking-wide text-[1.05rem]">{isExporting ? 'جاري التحضير...' : 'تصدير الكرت كصورة'}</span>
      </button>
    </div>
  );
}

export default FifaCard;
