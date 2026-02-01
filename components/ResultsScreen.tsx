
import React, { useMemo, useState, useRef } from 'react';
import { Team, Match } from '../types';
import { Trophy, Share2, RotateCcw, Medal, History, Camera, X, CheckCircle2 } from 'lucide-react';

interface ResultsScreenProps {
  teams: Team[];
  matches: Match[];
  onRestart: () => void;
}

const ResultsScreen: React.FC<ResultsScreenProps> = ({ teams, matches, onRestart }) => {
  const [teamPhoto, setTeamPhoto] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sortedTeams = useMemo(() => {
    return [...teams].sort((a, b) => {
      if (b.wins !== a.wins) return b.wins - a.wins;
      const diffA = a.pointsScored - a.pointsConceded;
      const diffB = b.pointsScored - b.pointsConceded;
      return diffB - diffA;
    });
  }, [teams]);

  const winner = sortedTeams[0];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setTeamPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setTeamPhoto(null);
    setPhotoFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleShare = async () => {
    const historyText = matches
      .filter(m => m.status === 'finished')
      .map(m => {
        const t1 = teams.find(t => t.id === m.team1Id)?.name;
        const t2 = teams.find(t => t.id === m.team2Id)?.name;
        return `▫️ ${t1} ${m.score1} x ${m.score2} ${t2}`;
      })
      .join('\n');

    const rankingText = sortedTeams
      .map((t, i) => `${i + 1}º - ${t.name} ${i === 0 ? '🏆' : ''} (${t.wins}V - ${t.losses}D)`)
      .join('\n');

    const shareTitle = `*🏆 RESULTADOS DO TORNEIO 🏆*`;
    const shareBody = `*🥇 CAMPEÃO: ${winner.name}*\n\n*📊 CLASSIFICAÇÃO:*\n${rankingText}\n\n*📅 HISTÓRICO:*\n${historyText}\n\n_Enviado via Placar Vôlei 4x4 🏐_`;
    
    const fullMessage = `${shareTitle}\n\n${shareBody}`;

    // Se tiver foto, tentamos o compartilhamento nativo para tentar enviar o arquivo
    if (photoFile && navigator.share && navigator.canShare && navigator.canShare({ files: [photoFile] })) {
      try {
        await navigator.share({
          files: [photoFile],
          title: 'Resultados Torneio',
          text: fullMessage,
        });
        return; // Sucesso no compartilhamento nativo
      } catch (err) {
        console.log("Compartilhamento nativo cancelado ou falhou, usando link direto...");
      }
    }

    // Link direto para WhatsApp (Garante que abra o app direto com o texto)
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(fullMessage)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 p-4 lg:p-8 overflow-hidden">
      {/* Título Campeão */}
      <div className="text-center mb-6 shrink-0">
        <div className="relative inline-block mb-2">
            <Trophy size={64} className="text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]" />
        </div>
        <h2 className="text-xl lg:text-3xl font-black text-slate-500 uppercase italic tracking-[0.2em] leading-none mb-1">TORNEIO FINALIZADO</h2>
        <div className="text-3xl lg:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-orange-400 to-purple-500 uppercase">
          CAMPEÃO: {winner.name}
        </div>
      </div>

      {/* Grid de Conteúdo */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-8 min-h-0 overflow-hidden mb-6">
        
        {/* Lado Esquerdo: Classificação + Upload Foto */}
        <section className="bg-slate-950/40 p-4 lg:p-6 rounded-[32px] border border-slate-800 flex flex-col min-h-0 overflow-hidden">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-2 shrink-0">
            <Medal size={20} className="text-purple-400" />
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Tabela de Classificação</h3>
          </div>
          
          <div className="flex-1 overflow-y-auto no-scrollbar space-y-4">
            <div className="space-y-3">
              {sortedTeams.map((team, idx) => (
                <div key={team.id} className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${idx === 0 ? 'bg-slate-800/60 border-yellow-400/50 shadow-lg shadow-yellow-900/10' : 'bg-slate-950/50 border-slate-800'}`}>
                  <div className="flex items-center gap-4">
                    <span className={`w-10 h-10 lg:w-12 lg:h-12 shrink-0 rounded-full flex items-center justify-center font-black text-lg lg:text-xl italic ${idx === 0 ? 'bg-yellow-400 text-slate-950 shadow-md' : 'bg-slate-800 text-slate-500'}`}>
                      {idx + 1}º
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <div className={`font-black uppercase tracking-tight text-sm lg:text-lg ${idx === 0 ? 'text-yellow-400' : 'text-slate-100'}`}>
                          {team.name}
                        </div>
                        {idx === 0 && (
                          <span className="bg-yellow-400 text-slate-950 text-[8px] font-black px-1.5 py-0.5 rounded uppercase flex items-center gap-1">
                            <CheckCircle2 size={8} /> Campeão
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 font-bold leading-tight">
                        {team.players.slice(0, 2).join(' - ')}<br/>{team.players.slice(2, 4).join(' - ')}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className={`text-sm lg:text-xl font-black ${idx === 0 ? 'text-yellow-400' : 'text-purple-400'}`}>{team.wins}V - {team.losses}D</div>
                    <div className="text-[9px] font-bold text-slate-600 uppercase tracking-tighter">Saldo: {team.pointsScored - team.pointsConceded}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Upload Area */}
            <div className="mt-6 p-4 rounded-3xl bg-slate-900/40 border-2 border-dashed border-slate-700 hover:border-purple-500/50 transition-all">
              {!teamPhoto ? (
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full flex flex-col items-center justify-center gap-3 py-4 group"
                >
                  <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center group-hover:bg-purple-500 group-hover:rotate-6 transition-all shadow-xl">
                    <Camera size={28} className="text-slate-400 group-hover:text-slate-950" />
                  </div>
                  <div className="text-center">
                    <span className="block text-[11px] font-black uppercase text-slate-300 tracking-widest group-hover:text-purple-400 transition-colors">FOTO DO CAMPEÃO</span>
                    <span className="block text-[8px] font-bold text-slate-600 uppercase mt-1 italic tracking-wider">Clique para adicionar</span>
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    capture="environment"
                    onChange={handleFileChange}
                  />
                </button>
              ) : (
                <div className="relative group overflow-hidden rounded-2xl">
                  <img src={teamPhoto} alt="Time Campeão" className="w-full h-52 object-cover transition-transform group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent opacity-60" />
                  <button 
                    onClick={removePhoto}
                    className="absolute top-3 right-3 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg z-10"
                    title="Remover foto"
                  >
                    <X size={16} />
                  </button>
                  <div className="absolute bottom-3 left-3 flex items-center gap-2">
                    <Camera size={14} className="text-purple-400" />
                    <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white drop-shadow-lg">FOTO REGISTRADA</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Lado Direito: Histórico */}
        <section className="bg-slate-950/40 p-4 lg:p-6 rounded-[32px] border border-slate-800 flex flex-col min-h-0 overflow-hidden">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-2 shrink-0">
            <History size={20} className="text-orange-400" />
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Histórico de Partidas</h3>
          </div>
          <div className="grid grid-cols-1 gap-2 overflow-y-auto no-scrollbar flex-1">
            {matches.filter(m => m.status === 'finished').map((m, idx) => {
              const t1 = teams.find(t => t.id === m.team1Id);
              const t2 = teams.find(t => t.id === m.team2Id);
              return (
                <div key={m.id} className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 flex justify-center items-center gap-4 text-[11px] font-black uppercase">
                   <div className="flex flex-col items-end flex-1 min-w-0">
                      <span className={`truncate w-full text-right ${t1?.id === winner.id ? 'text-yellow-400' : 'text-slate-400'}`}>{t1?.name}</span>
                   </div>
                   <div className="flex items-center gap-2 bg-slate-900 px-3 py-1 rounded-lg border border-slate-700 shadow-inner shrink-0">
                      <span className={`font-lcd text-sm ${m.score1 > m.score2 ? 'text-green-400' : 'text-slate-500'}`}>{m.score1}</span>
                      <span className="text-slate-700 text-[8px] italic">x</span>
                      <span className={`font-lcd text-sm ${m.score2 > m.score1 ? 'text-green-400' : 'text-slate-500'}`}>{m.score2}</span>
                   </div>
                   <div className="flex flex-col items-start flex-1 min-w-0">
                      <span className={`truncate w-full text-left ${t2?.id === winner.id ? 'text-yellow-400' : 'text-slate-400'}`}>{t2?.name}</span>
                   </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Botões de Ação */}
      <div className="grid grid-cols-2 gap-4 max-w-2xl mx-auto w-full shrink-0">
        <button
          onClick={handleShare}
          className="bg-[#25D366] hover:bg-[#20ba5a] text-white font-black py-4 lg:py-6 rounded-2xl lg:rounded-3xl shadow-2xl transition-all transform active:scale-95 flex items-center justify-center gap-3 uppercase text-xs lg:text-xl tracking-widest group"
        >
          <Share2 size={24} className="group-hover:rotate-12 transition-transform hidden sm:block" /> WHATSAPP
        </button>
        <button
          onClick={onRestart}
          className="bg-slate-800 hover:bg-slate-700 text-slate-400 font-bold py-4 lg:py-6 rounded-2xl lg:rounded-3xl transition transform active:scale-95 flex items-center justify-center gap-3 uppercase text-[10px] lg:text-xs tracking-widest"
        >
          <RotateCcw size={20} className="hidden sm:block" /> Novo Torneio
        </button>
      </div>
    </div>
  );
};

export default ResultsScreen;
