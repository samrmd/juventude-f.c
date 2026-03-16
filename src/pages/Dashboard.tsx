import React, { useState } from 'react';
import { useStore, Match } from '../store/useStore';
import { Users, Calendar, Plus, Trophy, MinusCircle, PlusCircle, Edit2, Trash2, X, Target, Handshake } from 'lucide-react';
import { Link } from 'react-router-dom';
import { clsx } from 'clsx';

export default function Dashboard() {
  const { players, matches, teamStats, updateTeamStats, isAdmin, addMatch, updateMatch, deleteMatch } = useStore();
  const [isEditingStats, setIsEditingStats] = useState(false);
  const [isMatchModalOpen, setIsMatchModalOpen] = useState(false);
  const [editingMatch, setEditingMatch] = useState<Match | null>(null);

  // Match Form State
  const [matchDate, setMatchDate] = useState('');
  const [matchLocation, setMatchLocation] = useState('');
  const [matchOpponent, setMatchOpponent] = useState('');
  const [matchType, setMatchType] = useState<'society' | 'field' | 'futsal'>('society');
  const [matchScoreA, setMatchScoreA] = useState('');
  const [matchScoreB, setMatchScoreB] = useState('');

  const totalPlayers = players.length;

  const now = new Date();
  const upcomingMatches = matches.filter(m => new Date(m.date) >= now).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const pastMatches = matches.filter(m => new Date(m.date) < now).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  const nextMatch = upcomingMatches[0];

  // Rankings
  const topScorers = [...players].sort((a, b) => b.stats.goals - a.stats.goals).slice(0, 5);
  const topAssists = [...players].sort((a, b) => b.stats.assists - a.stats.assists).slice(0, 5);

  const handleStatChange = (type: 'wins' | 'draws' | 'losses', increment: boolean) => {
    const currentVal = teamStats[type];
    const newVal = increment ? currentVal + 1 : Math.max(0, currentVal - 1);
    updateTeamStats({ [type]: newVal });
  };

  const openMatchModal = (match?: Match) => {
    if (match) {
      setEditingMatch(match);
      // Format date for datetime-local input (YYYY-MM-DDTHH:mm)
      const d = new Date(match.date);
      const tzOffset = d.getTimezoneOffset() * 60000;
      const localISOTime = (new Date(d.getTime() - tzOffset)).toISOString().slice(0, 16);
      setMatchDate(localISOTime);
      setMatchLocation(match.location);
      setMatchOpponent(match.opponent || '');
      setMatchType(match.type);
      setMatchScoreA(match.score?.teamA?.toString() || '');
      setMatchScoreB(match.score?.teamB?.toString() || '');
    } else {
      setEditingMatch(null);
      setMatchDate('');
      setMatchLocation('');
      setMatchOpponent('');
      setMatchType('society');
      setMatchScoreA('');
      setMatchScoreB('');
    }
    setIsMatchModalOpen(true);
  };

  const handleMatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const score = (matchScoreA !== '' && matchScoreB !== '') 
      ? { teamA: parseInt(matchScoreA), teamB: parseInt(matchScoreB) } 
      : undefined;

    if (editingMatch) {
      updateMatch(editingMatch.id, {
        date: new Date(matchDate).toISOString(),
        location: matchLocation,
        opponent: matchOpponent,
        type: matchType,
        score
      });
    } else {
      addMatch({
        date: new Date(matchDate).toISOString(),
        location: matchLocation,
        opponent: matchOpponent,
        type: matchType,
        playersPerSide: matchType === 'society' ? 7 : matchType === 'futsal' ? 5 : 11,
        lineup: { teamA: [], teamB: [] },
        attendance: {},
        score
      });
    }
    setIsMatchModalOpen(false);
  };

  return (
    <div className="p-4 space-y-8 pb-24">
      <h2 className="text-3xl font-display italic uppercase tracking-wider text-black mb-6">Painel do Time</h2>

      {/* Team Stats */}
      <div className="bg-white p-6 rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] border-2 border-black">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-display italic uppercase tracking-wider text-black flex items-center gap-2">
            <Trophy className="text-yellow-accent" size={24} />
            Desempenho
          </h3>
          {isAdmin && (
            <button
              onClick={() => setIsEditingStats(!isEditingStats)}
              className="text-xs text-black font-bold uppercase tracking-widest hover:underline"
            >
              {isEditingStats ? 'Concluir' : 'Editar'}
            </button>
          )}
        </div>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="flex flex-col items-center">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Vitórias</span>
            <span className="text-4xl font-display italic text-black">{teamStats.wins}</span>
            {isEditingStats && (
              <div className="flex gap-2 mt-2">
                <button onClick={() => handleStatChange('wins', false)} className="text-gray-400 hover:text-red-500 transition-colors"><MinusCircle size={20} /></button>
                <button onClick={() => handleStatChange('wins', true)} className="text-gray-400 hover:text-black transition-colors"><PlusCircle size={20} /></button>
              </div>
            )}
          </div>
          <div className="flex flex-col items-center border-x-2 border-gray-100">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Empates</span>
            <span className="text-4xl font-display italic text-gray-400">{teamStats.draws}</span>
            {isEditingStats && (
              <div className="flex gap-2 mt-2">
                <button onClick={() => handleStatChange('draws', false)} className="text-gray-400 hover:text-red-500 transition-colors"><MinusCircle size={20} /></button>
                <button onClick={() => handleStatChange('draws', true)} className="text-gray-400 hover:text-black transition-colors"><PlusCircle size={20} /></button>
              </div>
            )}
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Derrotas</span>
            <span className="text-4xl font-display italic text-red-500">{teamStats.losses}</span>
            {isEditingStats && (
              <div className="flex gap-2 mt-2">
                <button onClick={() => handleStatChange('losses', false)} className="text-gray-400 hover:text-red-500 transition-colors"><MinusCircle size={20} /></button>
                <button onClick={() => handleStatChange('losses', true)} className="text-gray-400 hover:text-black transition-colors"><PlusCircle size={20} /></button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Squad Carousel */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-display italic uppercase tracking-wider text-black flex items-center gap-2">
            <Users size={24} />
            Elenco ({totalPlayers})
          </h3>
          <Link to="/players" className="text-[10px] text-black hover:underline font-bold uppercase tracking-widest">
            Ver Todos
          </Link>
        </div>
        
        <div className="flex overflow-x-auto pb-4 pt-2 gap-4 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: 'none' }}>
          {players.map(player => (
            <div key={player.id} className="min-w-[140px] bg-white rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] border-2 border-black p-3 flex flex-col items-center snap-center shrink-0">
              <div className="w-28 h-28 rounded-none overflow-hidden bg-gray-100 mb-3 border border-gray-200">
                {player.photo ? (
                  <img src={player.photo} alt={player.nickname} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <Users size={32} />
                  </div>
                )}
              </div>
              <span className="font-black text-gray-900 text-sm truncate w-full text-center uppercase tracking-tighter">{player.nickname}</span>
              <span className="text-[10px] text-gray-500 truncate w-full text-center uppercase tracking-widest font-semibold mt-0.5">{player.position}</span>
            </div>
          ))}
          {players.length === 0 && (
            <div className="w-full text-center py-4 text-gray-500 text-sm bg-white rounded-xl border border-gray-100">
              Nenhum jogador cadastrado.
            </div>
          )}
        </div>
      </div>

      {/* Rankings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Scorers */}
        <div className="bg-white rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] border-2 border-black overflow-hidden">
          <div className="bg-black text-white p-4 flex items-center gap-2">
            <Target size={20} className="text-yellow-accent" />
            <h3 className="font-display italic uppercase tracking-wider text-lg">Artilharia</h3>
          </div>
          <div className="p-0">
            {topScorers.length > 0 && topScorers[0].stats.goals > 0 ? (
              topScorers.filter(p => p.stats.goals > 0).map((player, index) => (
                <div key={player.id} className="flex items-center justify-between p-3 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="text-gray-400 font-bold w-4 text-center">{index + 1}º</span>
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-100">
                      {player.photo ? (
                        <img src={player.photo} alt={player.nickname} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                          <Users size={14} />
                        </div>
                      )}
                    </div>
                    <span className="font-medium text-gray-900 text-sm">{player.nickname}</span>
                  </div>
                  <span className="font-bold text-green-600">{player.stats.goals}</span>
                </div>
              ))
            ) : (
              <div className="p-4 text-center text-sm text-gray-500">Nenhum gol registrado.</div>
            )}
          </div>
        </div>

        {/* Top Assists */}
        <div className="bg-white rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] border-2 border-black overflow-hidden">
          <div className="bg-black text-white p-4 flex items-center gap-2">
            <Handshake size={20} className="text-yellow-accent" />
            <h3 className="font-display italic uppercase tracking-wider text-lg">Assistências</h3>
          </div>
          <div className="p-0">
            {topAssists.length > 0 && topAssists[0].stats.assists > 0 ? (
              topAssists.filter(p => p.stats.assists > 0).map((player, index) => (
                <div key={player.id} className="flex items-center justify-between p-3 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="text-gray-400 font-bold w-4 text-center">{index + 1}º</span>
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-100">
                      {player.photo ? (
                        <img src={player.photo} alt={player.nickname} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                          <Users size={14} />
                        </div>
                      )}
                    </div>
                    <span className="font-medium text-gray-900 text-sm">{player.nickname}</span>
                  </div>
                  <span className="font-bold text-blue-600">{player.stats.assists}</span>
                </div>
              ))
            ) : (
              <div className="p-4 text-center text-sm text-gray-500">Nenhuma assistência registrada.</div>
            )}
          </div>
        </div>
      </div>

      {/* Next Match Card */}
      {(nextMatch || isAdmin) && (
        <div className="bg-black p-6 rounded-none shadow-[4px_4px_0px_0px_rgba(226,255,0,1)] border-2 border-yellow-accent text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Calendar size={120} />
          </div>
          <div className="flex justify-between items-start relative z-10">
            <h3 className="text-xl font-display italic uppercase tracking-wider mb-2 flex items-center gap-2 text-yellow-accent">
              <Calendar size={24} /> Próxima Partida
            </h3>
            {isAdmin && (
              <button onClick={() => openMatchModal(nextMatch)} className="bg-white/10 p-2 rounded-none border border-white/20 hover:bg-white/20 transition-colors">
                <Edit2 size={16} />
              </button>
            )}
          </div>
          
          {nextMatch ? (
            <div className="relative z-10 mt-4">
              <p className="text-4xl font-display italic uppercase tracking-wider mb-1">
                {new Date(nextMatch.date).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).replace('.', '')}
              </p>
              <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">{nextMatch.location} • {nextMatch.type}</p>
              {nextMatch.opponent && (
                <p className="text-yellow-accent font-black text-2xl uppercase tracking-tighter italic mb-6">JUVENTUDE VS {nextMatch.opponent}</p>
              )}
              <Link to="/lineup" className="bg-white text-black px-6 py-3 rounded-none font-bold text-sm hover:bg-yellow-accent transition-colors inline-block uppercase tracking-widest">
                Ver Detalhes / Escalação
              </Link>
            </div>
          ) : (
            <div className="py-4 relative z-10">
              <p className="text-gray-400 mb-4 font-bold uppercase tracking-widest text-sm">Nenhuma partida agendada.</p>
              {isAdmin && (
                <button onClick={() => openMatchModal()} className="bg-yellow-accent text-black px-6 py-3 rounded-none font-bold text-sm hover:bg-white transition-colors inline-flex items-center gap-2 uppercase tracking-widest">
                  <Plus size={18} /> Marcar Jogo
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Matches List */}
      {(upcomingMatches.length > 1 || pastMatches.length > 0 || isAdmin) && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-display italic uppercase tracking-wider text-black">Agenda de Jogos</h3>
            {isAdmin && (
              <button onClick={() => openMatchModal()} className="text-[10px] text-black font-bold uppercase tracking-widest flex items-center gap-1 hover:underline">
                <Plus size={16} /> Nova Partida
              </button>
            )}
          </div>

        {upcomingMatches.length > 1 && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-gray-500 uppercase tracking-widest">Próximos Jogos</h4>
            {upcomingMatches.slice(1).map(match => (
              <div key={match.id} className="relative bg-white p-4 rounded-xl border border-gray-200 flex justify-between items-center overflow-hidden group hover:border-gray-900 transition-colors">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-yellow-400" />
                <div className="pl-2">
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-0.5">
                    {new Date(match.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).replace('.', '')} • {match.type}
                  </p>
                  <p className="font-black text-gray-900 uppercase tracking-tighter text-lg leading-none italic">
                    {match.opponent ? `JUVENTUDE VS ${match.opponent}` : 'TREINO COLETIVO'}
                  </p>
                </div>
                {isAdmin && (
                  <div className="flex gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openMatchModal(match)} className="p-2 text-gray-400 hover:text-black transition-colors"><Edit2 size={16} /></button>
                    <button onClick={() => { if(confirm('Excluir partida?')) deleteMatch(match.id); }} className="p-2 text-gray-400 hover:text-red-600 transition-colors"><Trash2 size={16} /></button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {pastMatches.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-gray-500 uppercase tracking-widest">Resultados Anteriores</h4>
            {pastMatches.map(match => {
              const isWin = match.score && match.score.teamA > match.score.teamB;
              const isLoss = match.score && match.score.teamA < match.score.teamB;
              
              return (
              <div key={match.id} className="relative bg-white p-4 rounded-xl border border-gray-200 flex justify-between items-center overflow-hidden group hover:border-gray-900 transition-colors">
                {match.score && (
                  <div className={clsx(
                    "absolute left-0 top-0 bottom-0 w-1.5",
                    isWin ? "bg-green-500" : isLoss ? "bg-red-500" : "bg-gray-400"
                  )} />
                )}
                <div className="pl-2">
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-0.5">
                    {new Date(match.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '')} • {match.type}
                  </p>
                  <p className="font-black text-gray-900 uppercase tracking-tighter text-lg leading-none italic">
                    {match.opponent ? `JUVENTUDE VS ${match.opponent}` : 'TREINO COLETIVO'}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  {match.score ? (
                    <div className="flex items-center gap-2 bg-gray-900 text-white px-3 py-1.5 transform -skew-x-6">
                      <span className="font-black text-xl transform skew-x-6">{match.score.teamA}</span>
                      <span className="text-gray-500 font-black text-sm transform skew-x-6">-</span>
                      <span className="font-black text-xl transform skew-x-6">{match.score.teamB}</span>
                    </div>
                  ) : (
                    <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Sem placar</span>
                  )}
                  {isAdmin && (
                    <div className="flex gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openMatchModal(match)} className="p-2 text-gray-400 hover:text-black transition-colors"><Edit2 size={16} /></button>
                      <button onClick={() => { if(confirm('Excluir partida?')) deleteMatch(match.id); }} className="p-2 text-gray-400 hover:text-red-600 transition-colors"><Trash2 size={16} /></button>
                    </div>
                  )}
                </div>
              </div>
            )})}
          </div>
        )}
        </div>
      )}

      {/* Match Modal */}
      {isMatchModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 border border-gray-200 shadow-2xl animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">
                {editingMatch ? 'Editar Partida' : 'Nova Partida'}
              </h3>
              <button onClick={() => setIsMatchModalOpen(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleMatchSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-gray-500 uppercase mb-1">Data e Hora</label>
                <input
                  type="datetime-local"
                  value={matchDate}
                  onChange={(e) => setMatchDate(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-gray-900 focus:outline-none focus:border-green-600"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 uppercase mb-1">Local</label>
                <input
                  type="text"
                  value={matchLocation}
                  onChange={(e) => setMatchLocation(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-gray-900 focus:outline-none focus:border-green-600"
                  placeholder="Ex: Arena Soccer"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 uppercase mb-1">Adversário (Opcional)</label>
                <input
                  type="text"
                  value={matchOpponent}
                  onChange={(e) => setMatchOpponent(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-gray-900 focus:outline-none focus:border-green-600"
                  placeholder="Ex: Real Madrid (Deixe em branco para treino)"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 uppercase mb-1">Tipo de Jogo</label>
                <select
                  value={matchType}
                  onChange={(e) => setMatchType(e.target.value as any)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-gray-900 focus:outline-none focus:border-green-600"
                >
                  <option value="society">Society</option>
                  <option value="field">Campo</option>
                  <option value="futsal">Futsal</option>
                </select>
              </div>

              {/* Placar (Apenas se for edição ou jogo passado) */}
              <div className="pt-4 border-t border-gray-100">
                <label className="block text-xs text-gray-500 uppercase mb-2">Placar Final (Opcional)</label>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <span className="text-xs text-gray-500 block mb-1">JUVENTUDE</span>
                    <input
                      type="number"
                      value={matchScoreA}
                      onChange={(e) => setMatchScoreA(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-center text-xl font-bold focus:outline-none focus:border-green-600"
                      placeholder="0"
                    />
                  </div>
                  <span className="text-xl font-bold text-gray-400 mt-4">X</span>
                  <div className="flex-1">
                    <span className="text-xs text-gray-500 block mb-1">ADVERSÁRIO</span>
                    <input
                      type="number"
                      value={matchScoreB}
                      onChange={(e) => setMatchScoreB(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-center text-xl font-bold focus:outline-none focus:border-green-600"
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsMatchModalOpen(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-xl font-medium transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold transition-colors shadow-lg"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
