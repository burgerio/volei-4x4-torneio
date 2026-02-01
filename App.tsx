
import React, { useState, useCallback } from 'react';
import SetupScreen from './components/SetupScreen';
import TournamentScreen from './components/TournamentScreen';
import ResultsScreen from './components/ResultsScreen';
import { Team, Match, AppState } from './types';

interface UndoState {
  matchId: number;
  score1: number;
  score2: number;
}

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('setup');
  const [teams, setTeams] = useState<Team[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [activeMatchIndex, setActiveMatchIndex] = useState<number | null>(null);
  const [lastScore, setLastScore] = useState<UndoState | null>(null);

  const startTournament = useCallback((initialTeams: Team[]) => {
    const emptyMatches: Match[] = Array.from({ length: 18 }, (_, i) => ({
      id: i,
      team1Id: '',
      team2Id: '',
      score1: 0,
      score2: 0,
      status: 'pending'
    }));

    setTeams(initialTeams);
    setMatches(emptyMatches);
    setAppState('tournament');
    setActiveMatchIndex(null);
    setLastScore(null);
  }, []);

  const reorganizeFutureMatches = useCallback((currentMatches: Match[], currentIndex: number, currentTeams: Team[]) => {
    const updated = [...currentMatches];
    
    for (let i = currentIndex; i < updated.length - 1; i++) {
      const matchActual = updated[i];
      if (matchActual.status !== 'finished') break;

      const winnerId = matchActual.score1 > matchActual.score2 ? matchActual.team1Id : matchActual.team2Id;
      const loserId = matchActual.score1 > matchActual.score2 ? matchActual.team2Id : matchActual.team1Id;
      const waitingId = currentTeams.find(t => t.id !== matchActual.team1Id && t.id !== matchActual.team2Id)?.id || '';

      let winnerStreak = 1;
      if (i > 0) {
        const prevMatch = updated[i - 1];
        if (prevMatch.team1Id === winnerId || prevMatch.team2Id === winnerId) {
          winnerStreak = 2;
        }
      }

      const nextMatch = { ...updated[i + 1] };
      if (winnerStreak < 2) {
        nextMatch.team1Id = winnerId;
        nextMatch.team2Id = waitingId;
      } else {
        nextMatch.team1Id = loserId;
        nextMatch.team2Id = waitingId;
      }
      updated[i + 1] = nextMatch;
    }
    return updated;
  }, []);

  const selectFirstMatch = useCallback((team1Idx: number, team2Idx: number) => {
    setMatches(prev => {
      const newMatches = [...prev];
      newMatches[0].team1Id = teams[team1Idx].id;
      newMatches[0].team2Id = teams[team2Idx].id;
      newMatches[0].status = 'pending';
      return newMatches;
    });
    setActiveMatchIndex(0);
  }, [teams]);

  const updateMatchScore = useCallback((matchId: number, score1: number, score2: number, isFinished: boolean) => {
    setMatches(prev => {
      // Salva estado para undo apenas se for uma mudança de pontuação (não finalização direta sem mudança)
      const currentMatch = prev.find(m => m.id === matchId);
      if (currentMatch) {
        setLastScore({ matchId, score1: currentMatch.score1, score2: currentMatch.score2 });
      }

      let updated = prev.map(m => {
        if (m.id === matchId) {
          return { ...m, score1, score2, status: isFinished ? 'finished' : 'ongoing' };
        }
        return m;
      });

      if (isFinished) {
        const finishedMatch = updated.find(m => m.id === matchId);
        if (finishedMatch) {
          setTeams(prevTeams => prevTeams.map(t => {
            let u = { ...t };
            if (t.id === finishedMatch.team1Id) {
              u.pointsScored += score1;
              u.pointsConceded += score2;
              if (score1 > score2) u.wins += 1;
              else u.losses += 1;
            } else if (t.id === finishedMatch.team2Id) {
              u.pointsScored += score2;
              u.pointsConceded += score1;
              if (score2 > score1) u.wins += 1;
              else u.losses += 1;
            }
            return u;
          }));
          
          updated = reorganizeFutureMatches(updated, matchId, teams);
          if (matchId < 17) setActiveMatchIndex(matchId + 1);
        }
      }
      return updated;
    });
  }, [reorganizeFutureMatches, teams]);

  const undoLastAction = useCallback(() => {
    if (!lastScore) return;
    setMatches(prev => prev.map(m => {
      if (m.id === lastScore.matchId) {
        return { ...m, score1: lastScore.score1, score2: lastScore.score2, status: 'ongoing' };
      }
      return m;
    }));
    setLastScore(null);
  }, [lastScore]);

  const finishTournament = useCallback(() => {
    setAppState('results');
  }, []);

  const resetTournament = useCallback(() => {
    setAppState('setup');
    setTeams([]);
    setMatches([]);
    setActiveMatchIndex(null);
    setLastScore(null);
  }, []);

  return (
    <div className="h-screen w-screen bg-slate-950 flex flex-col items-center justify-center p-0 lg:p-4 text-white overflow-hidden">
      <div className="w-full h-full lg:max-w-7xl bg-slate-900 lg:shadow-2xl lg:rounded-[40px] overflow-hidden border-none lg:border lg:border-slate-800 flex flex-col">
        {appState === 'setup' && (
          <SetupScreen onStart={startTournament} />
        )}
        {appState === 'tournament' && (
          <TournamentScreen 
            teams={teams} 
            matches={matches} 
            activeMatchIndex={activeMatchIndex}
            setActiveMatchIndex={setActiveMatchIndex}
            onUpdateScore={updateMatchScore}
            onUndo={undoLastAction}
            canUndo={!!lastScore}
            onFinish={finishTournament}
            onBack={resetTournament}
            onSelectFirstMatch={selectFirstMatch}
          />
        )}
        {appState === 'results' && (
          <ResultsScreen 
            teams={teams} 
            matches={matches} 
            onRestart={resetTournament} 
          />
        )}
      </div>
    </div>
  );
};

export default App;
