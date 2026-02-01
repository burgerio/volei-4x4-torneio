
import React, { useMemo, useRef, useEffect } from 'react';
import { Team, Match } from '../types';
import { Trophy, History, ArrowLeft, PlayCircle, Undo2 } from 'lucide-react';

interface TournamentScreenProps {
  teams: Team[];
  matches: Match[];
  activeMatchIndex: number | null;
  setActiveMatchIndex: (idx: number | null) => void;
  onUpdateScore: (matchId: number, score1: number, score2: number, finished: boolean) => void;
  onUndo: () => void;
  canUndo: boolean;
  onFinish: () => void;
  onBack: () => void;
  onSelectFirstMatch: (t1: number, t2: number) => void;
}

const TournamentScreen: React.FC<TournamentScreenProps> = ({
  teams,
  matches,
  activeMatchIndex,
  setActiveMatchIndex,
  onUpdateScore,
  onUndo,
  canUndo,
  onFinish,
  onBack,
  onSelectFirstMatch
}) => {
  const activeMatch = activeMatchIndex !== null ? matches[activeMatchIndex] : null;
  const team1 = activeMatch ? teams.find(t => t.id === activeMatch.team1Id) : null;
  const team2 = activeMatch ? teams.find(t => t.id === activeMatch.team2Id) : null;
  
  const historyRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  const sortedTeams = useMemo(() => {
    return [...teams].sort((a, b) => {
      if (b.wins !== a.wins) return b.wins - a.wins;
      const diffA = a.pointsScored - a.pointsConceded;
      const diffB = b.pointsScored - b.pointsConceded;
      return diffB - diffA;
    });
  }, [teams]);

  const handleScore = (teamNum: 1 | 2, delta: number) => {
    if (!activeMatch) return;
    let s1 = activeMatch.score1;
    let s2 = activeMatch.score2;

    if (teamNum === 1) s1 = Math.max(0, s1 + delta);
    else s2 = Math.max(0, s2 + delta);

    const isFinished = s1 >= 15 || s2 >= 15;
    onUpdateScore(activeMatch.id, s1, s2, isFinished);
  };

  useEffect(() => {
    if (activeMatchIndex !== null && historyRef.current) {
      const activeEl = historyRef.current.children[activeMatchIndex + 1] as HTMLElement;
      if (activeEl) {
        historyRef.current.scrollTo({
          top: activeEl.offsetTop - historyRef.current.offsetTop - 10,
          behavior: 'smooth'
        });
      }
    }
  }, [activeMatchIndex]);

  return (
    <div className="flex flex-col h-full bg-slate-900 overflow-hidden">
      {/* Navbar */}
      <div className="flex items-center justify-between px-4 py-2 lg:py-4 bg-slate-950 border-b border-slate-800 shrink-0">
        <button onClick={onBack} className="text-slate-500 hover:text-white flex items-center gap-1 transition">
          <ArrowLeft size={16} /> <span className="text-[10px] font-bold uppercase tracking-widest hidden sm:inline">Setup</span>
        </button>
        <div className="text-purple-400 font-black text-xs lg:text-lg tracking-[0.4em] uppercase text-center flex-1">TORNEIO 4X4 DINÂMICO</div>
        <div className="flex items-center gap-2">
           {canUndo && (
             <button 
               onClick={onUndo}
               className="bg-slate-800 text-slate-300 p-2 rounded-full hover:bg-slate-700 transition"
               title="Desfazer"
             >
               <Undo2 size={18} />
             </button>
           )}
           <button onClick={onFinish} className="bg-purple-500 text-slate-950 px-4 py-1.5 rounded-full text-[10px] font-black uppercase hover:bg-white transition shadow-lg shrink-0">Finalizar</button>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:grid lg:grid-cols-12 gap-2 lg:gap-4 p-2 lg:p-4 overflow-hidden min-h-0">
        
        {/* Coluna Lateral: Histórico Dinâmico */}
        <div className="lg:col-span-3 flex flex-col min-h-0 overflow-hidden h-[130px] lg:h-full">
          <div 
            ref={historyRef}
            className="bg-slate-800/40 p-3 rounded-2xl lg:rounded-3xl border border-slate-700/30 flex lg:flex-col gap-2 h-full overflow-x-auto lg:overflow-y-auto no-scrollbar shadow-inner"
          >
            <div className="hidden lg:flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 sticky top-0 bg-slate-800/40 py-1 z-10">
              <History size={14}/> Sequência (18 Jogos)
            </div>
            {matches.map((m, idx) => {
              const t1 = teams.find(t => t.id === m.team1Id);
              const t2 = teams.find(t => t.id === m.team2Id);
              const isPlaying = activeMatchIndex === idx;
              const isDone = m.status === 'finished';
              const isUnknown = !m.team1Id || !m.team2Id;

              return (
                <div 
                  key={m.id} 
                  className={`flex flex-col items-center justify-center p-2 lg:p-3 rounded-xl lg:rounded-2xl border transition-all shrink-0 min-w-[140px] lg:min-w-0 ${isPlaying ? 'bg-purple-500 text-slate-950 border-purple-200 shadow-md scale-[1.02]' : 'bg-slate-950/40 border-slate-800 text-slate-400'} ${isDone ? 'opacity-30' : ''}`}
                >
                  <div className="flex items-center justify-between w-full font-black text-[9px] lg:text-[10px] uppercase truncate">
                    <span className="truncate flex-1 text-left">{isUnknown ? 'A definir' : t1?.name}</span>
                    <span className="px-1 opacity-40 italic font-serif">vs</span>
                    <span className="truncate flex-1 text-right">{isUnknown ? 'A definir' : t2?.name}</span>
                  </div>
                  <div className="text-xs lg:text-sm font-lcd mt-1 flex gap-2">
                    {isUnknown ? <span className="opacity-20">--</span> : <span>{m.score1}</span>}
                    <span className="opacity-30">|</span>
                    {isUnknown ? <span className="opacity-20">--</span> : <span>{m.score2}</span>}
                  </div>
                  <div className="text-[7px] font-black uppercase tracking-widest opacity-40 mt-1">JOGO {idx + 1}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Área Central */}
        <div className="lg:col-span-6 flex flex-col min-h-0">
          <div className="bg-gradient-to-b from-slate-800 to-slate-950 rounded-3xl lg:rounded-[48px] p-4 lg:p-8 border border-slate-700 shadow-2xl flex flex-col h-full overflow-hidden justify-center relative">
            
            {activeMatchIndex === null ? (
              <div className="flex flex-col h-full">
                <div className="text-center mb-6 shrink-0 pt-4">
                   <h3 className="text-purple-300 font-black uppercase tracking-[0.2em] text-sm lg:text-xl flex items-center justify-center gap-3">
                     <PlayCircle className="animate-pulse" size={24} /> SELECIONE O JOGO DE ABERTURA
                   </h3>
                   <p className="text-slate-500 text-[10px] font-bold uppercase mt-2 tracking-widest">Use a barra abaixo ou deslize para ver as opções</p>
                </div>
                
                <div 
                  ref={carouselRef}
                  className="w-full overflow-x-auto flex items-center gap-6 lg:gap-10 px-8 py-6 snap-x snap-mandatory flex-1
                             scrollbar-thin scrollbar-thumb-purple-500 scrollbar-track-slate-800"
                  style={{
                    scrollbarWidth: 'thin',
                    scrollbarColor: '#a855f7 #1e293b'
                  }}
                >
                  {[ 
                    { t1: 0, t2: 1, label: 'PARTIDA ALPHA' }, 
                    { t1: 1, t2: 2, label: 'PARTIDA BETA' }, 
                    { t1: 2, t2: 0, label: 'PARTIDA GAMMA' } 
                  ].map((pair, idx) => (
                    <button 
                      key={idx}
                      onClick={() => onSelectFirstMatch(pair.t1, pair.t2)}
                      className="min-w-[85%] sm:min-w-[280px] lg:min-w-[340px] h-[320px] lg:h-[450px] bg-slate-900 rounded-[40px] border-2 border-slate-700 hover:border-purple-400 hover:scale-[1.02] transition-all shadow-2xl flex flex-col items-center justify-center p-8 group relative shrink-0 snap-center"
                    >
                      <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-purple-500 to-orange-500 opacity-0 group-hover:opacity-100 transition-opacity rounded-t-full" />
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-8">{pair.label}</span>
                      <div className="flex flex-col items-center gap-6 w-full flex-1 justify-center">
                        <span className="text-purple-300 font-black uppercase text-center text-2xl lg:text-4xl truncate w-full drop-shadow-lg">{teams[pair.t1].name}</span>
                        <div className="text-slate-700 font-black italic text-xl lg:text-2xl">VS</div>
                        <span className="text-orange-300 font-black uppercase text-center text-2xl lg:text-4xl truncate w-full drop-shadow-lg">{teams[pair.t2].name}</span>
                      </div>
                      <div className="mt-8 bg-white text-slate-950 px-10 py-4 rounded-full font-black text-[10px] lg:text-xs uppercase shadow-xl group-hover:bg-purple-400 transition-all transform active:scale-95">COMEÇAR</div>
                    </button>
                  ))}
                </div>

                {/* Indicadores visuais redundantes */}
                <div className="flex justify-center gap-2 pb-6 pt-2 shrink-0">
                   {[0, 1, 2].map((i) => (
                     <div key={i} className="w-1.5 h-1.5 rounded-full bg-slate-800" />
                   ))}
                </div>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center mb-4 lg:mb-8 px-2 shrink-0">
                   <div className="text-purple-300 font-black uppercase text-center flex-1 text-sm lg:text-3xl truncate drop-shadow-md">{team1?.name || '---'}</div>
                   <div className="text-slate-600 font-black text-lg lg:text-4xl italic px-4">VS</div>
                   <div className="text-orange-300 font-black uppercase text-center flex-1 text-sm lg:text-3xl truncate drop-shadow-md">{team2?.name || '---'}</div>
                </div>
                
                <div className="flex flex-1 items-center justify-around w-full gap-2 lg:gap-8 min-h-0">
                  {/* Time 1 */}
                  <div className="flex flex-col items-center gap-4 lg:gap-8 flex-1">
                    <div className="bg-slate-950 rounded-[32px] lg:rounded-[50px] w-full max-w-[200px] lg:max-w-[340px] aspect-[4/5] flex items-center justify-center border-2 lg:border-4 border-purple-500/40 shadow-[inset_0_0_40px_rgba(0,0,0,0.8)] relative group">
                       <span className="text-8xl lg:text-[15rem] font-lcd text-purple-300 leading-none select-none drop-shadow-[0_0_20px_rgba(168,85,247,0.5)]">
                        {activeMatch.score1}
                      </span>
                    </div>
                    <div className="flex gap-3 lg:gap-6 shrink-0">
                      <button onClick={() => handleScore(1, 1)} className="bg-purple-500 text-slate-950 w-16 h-16 lg:w-28 lg:h-28 rounded-2xl lg:rounded-[40px] font-black text-4xl lg:text-7xl shadow-2xl active:scale-90 transition transform hover:brightness-110 hover:-translate-y-1">+</button>
                      <button onClick={() => handleScore(1, -1)} className="bg-slate-800 text-purple-300 w-16 h-16 lg:w-28 lg:h-28 rounded-2xl lg:rounded-[40px] font-black text-2xl lg:text-5xl border-2 border-purple-500/20 active:scale-90 transition transform hover:bg-slate-700">-</button>
                    </div>
                  </div>

                  {/* Time 2 */}
                  <div className="flex flex-col items-center gap-4 lg:gap-8 flex-1">
                    <div className="bg-slate-950 rounded-[32px] lg:rounded-[50px] w-full max-w-[200px] lg:max-w-[340px] aspect-[4/5] flex items-center justify-center border-2 lg:border-4 border-orange-500/40 shadow-[inset_0_0_40px_rgba(0,0,0,0.8)] relative group">
                      <span className="text-8xl lg:text-[15rem] font-lcd text-orange-300 leading-none select-none drop-shadow-[0_0_20px_rgba(249,115,22,0.5)]">
                        {activeMatch.score2}
                      </span>
                    </div>
                    <div className="flex gap-3 lg:gap-6 shrink-0">
                      <button onClick={() => handleScore(2, 1)} className="bg-orange-500 text-slate-950 w-16 h-16 lg:w-28 lg:h-28 rounded-2xl lg:rounded-[40px] font-black text-4xl lg:text-7xl shadow-2xl active:scale-90 transition transform hover:brightness-110 hover:-translate-y-1">+</button>
                      <button onClick={() => handleScore(2, -1)} className="bg-slate-800 text-orange-300 w-16 h-16 lg:w-28 lg:h-28 rounded-2xl lg:rounded-[40px] font-black text-2xl lg:text-5xl border-2 border-orange-500/20 active:scale-90 transition transform hover:bg-slate-700">-</button>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex flex-col items-center shrink-0">
                   <div className="text-[10px] font-black uppercase text-slate-500 tracking-[0.6em] mb-3">Progresso: Jogo {activeMatchIndex + 1} / 18</div>
                   <div className="w-64 h-1.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                      <div 
                        className="h-full bg-gradient-to-r from-purple-500 to-orange-500 transition-all duration-700 ease-out shadow-[0_0_10px_rgba(168,85,247,0.5)]" 
                        style={{ width: `${((activeMatchIndex + 1) / 18) * 100}%` }} 
                      />
                   </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Coluna Lateral: Pódio */}
        <div className="lg:col-span-3 flex flex-col min-h-0 overflow-hidden h-[130px] lg:h-full">
           <div className="bg-slate-800/20 p-3 lg:p-6 rounded-2xl lg:rounded-[32px] border border-slate-700/20 flex flex-col h-full overflow-hidden">
             <div className="hidden lg:block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 text-center">Classificação Ao Vivo</div>
             
             <div className="flex items-end justify-center gap-2 lg:gap-3 flex-1 min-h-0">
                <div className="flex flex-col items-center flex-1 min-w-0">
                  <div className="text-[8px] lg:text-[10px] font-black uppercase text-slate-400 mb-1 truncate w-full text-center">{sortedTeams[1].name}</div>
                  <div className="bg-slate-700 w-full h-10 lg:h-20 rounded-t-xl flex items-center justify-center border-x border-t border-slate-600 shadow-lg">
                    <span className="text-xs lg:text-xl font-black text-white italic">2º</span>
                  </div>
                </div>

                <div className="flex flex-col items-center flex-1 min-w-0">
                  <Trophy size={16} className="text-yellow-400 mb-1 animate-bounce lg:block hidden" />
                  <div className="text-[9px] lg:text-[12px] font-black uppercase text-yellow-400 mb-1 truncate w-full text-center">{sortedTeams[0].name}</div>
                  <div className="bg-gradient-to-t from-orange-500 to-yellow-400 w-full h-14 lg:h-32 rounded-t-xl flex items-center justify-center border-x border-t border-yellow-200 shadow-2xl">
                    <span className="text-sm lg:text-3xl font-black text-slate-900 italic">1º</span>
                  </div>
                </div>

                <div className="flex flex-col items-center flex-1 min-w-0">
                  <div className="text-[8px] lg:text-[10px] font-black uppercase text-slate-400 mb-1 truncate w-full text-center">{sortedTeams[2].name}</div>
                  <div className="bg-slate-800 w-full h-8 lg:h-14 rounded-t-xl flex items-center justify-center border-x border-t border-slate-700 shadow-lg">
                    <span className="text-xs lg:text-lg font-black text-slate-500 italic">3º</span>
                  </div>
                </div>
             </div>

             <div className="mt-6 hidden lg:block overflow-hidden">
                <div className="text-[9px] font-bold text-slate-600 mb-3 uppercase border-b border-slate-800 pb-2 flex justify-between">
                   <span>Resumo</span>
                   <span>Pontos</span>
                </div>
                {sortedTeams.map((t, i) => (
                  <div key={t.id} className="flex justify-between items-center text-[10px] mb-2 font-black">
                    <span className="text-slate-400 truncate pr-2 tracking-tight">{i+1}º {t.name}</span>
                    <span className="text-purple-400 shrink-0 tabular-nums">{t.wins}V - {t.losses}D</span>
                  </div>
                ))}
             </div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default TournamentScreen;
