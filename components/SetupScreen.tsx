
import React, { useState } from 'react';
import { Team } from '../types';
import { Users, Trophy } from 'lucide-react';

interface SetupScreenProps {
  onStart: (teams: Team[]) => void;
}

const SetupScreen: React.FC<SetupScreenProps> = ({ onStart }) => {
  const [teamData, setTeamData] = useState([
    { name: 'Time Roxo', players: ['', '', '', ''], border: 'border-purple-400', color: 'text-purple-400' },
    { name: 'Time Laranja', players: ['', '', '', ''], border: 'border-orange-400', color: 'text-orange-400' },
    { name: 'Time Amarelo', players: ['', '', '', ''], border: 'border-yellow-200', color: 'text-yellow-200' },
  ]);

  const handleTeamNameChange = (index: number, val: string) => {
    const next = [...teamData];
    next[index].name = val;
    setTeamData(next);
  };

  const handlePlayerNameChange = (teamIndex: number, playerIndex: number, val: string) => {
    const next = [...teamData];
    next[teamIndex].players[playerIndex] = val;
    setTeamData(next);
  };

  const handleStart = () => {
    const formattedTeams: Team[] = teamData.map((t, idx) => ({
      id: `team-${idx}`,
      name: t.name || `Time ${idx + 1}`,
      players: t.players.map((p, pIdx) => p || `Jogador ${pIdx + 1}`),
      wins: 0,
      losses: 0,
      pointsScored: 0,
      pointsConceded: 0
    }));
    onStart(formattedTeams);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 p-4 lg:p-8 overflow-hidden">
      <div className="text-center mb-4 lg:mb-8 shrink-0">
        <h1 className="text-3xl lg:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-orange-400 to-yellow-200 flex items-center justify-center gap-3">
          VOLEI 4X4 <Trophy className="text-yellow-200" size={32} />
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6 flex-1 min-h-0 overflow-hidden mb-6">
        {teamData.map((team, tIdx) => (
          <div key={tIdx} className={`bg-slate-800/50 p-4 lg:p-6 rounded-[32px] border-2 ${team.border} shadow-2xl flex flex-col min-h-0`}>
            <input
              type="text"
              value={team.name}
              onChange={(e) => handleTeamNameChange(tIdx, e.target.value)}
              className="w-full text-xl lg:text-2xl font-black bg-slate-950/50 rounded-2xl px-4 py-3 outline-none border-b-2 border-transparent focus:border-white text-white text-center mb-4 shrink-0"
            />
            
            <div className="grid grid-cols-1 gap-2 flex-1 overflow-y-auto no-scrollbar">
              {team.players.map((player, pIdx) => (
                <div key={pIdx} className="flex items-center gap-3 bg-slate-950/30 p-3 lg:p-4 rounded-xl border border-slate-700/30">
                  <Users size={16} className="text-slate-500 shrink-0" />
                  <input
                    type="text"
                    value={player}
                    onChange={(e) => handlePlayerNameChange(tIdx, pIdx, e.target.value)}
                    placeholder={`Jogador ${pIdx + 1}`}
                    className="w-full text-sm lg:text-base font-bold outline-none bg-transparent text-slate-200 placeholder-slate-700"
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="w-full lg:max-w-md mx-auto shrink-0">
        <button
          onClick={handleStart}
          className="w-full bg-gradient-to-r from-purple-500 via-orange-500 to-yellow-400 hover:brightness-110 text-slate-950 font-black py-4 lg:py-6 rounded-2xl lg:rounded-3xl transition-all transform active:scale-95 shadow-2xl text-xl lg:text-2xl uppercase"
        >
          Iniciar Torneio
        </button>
      </div>
    </div>
  );
};

export default SetupScreen;
