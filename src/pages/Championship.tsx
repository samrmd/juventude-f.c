import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Trophy, Medal, AlertCircle, TrendingUp } from 'lucide-react';
import { clsx } from 'clsx';

export default function Championship() {
  const { players } = useStore();
  const [activeTab, setActiveTab] = useState<'ranking' | 'table'>('ranking');

  // Sort players by goals (descending)
  const topScorers = [...players]
    .filter(p => p.stats.goals > 0)
    .sort((a, b) => b.stats.goals - a.stats.goals);

  // Sort players by assists (descending)
  const topAssists = [...players]
    .filter(p => p.stats.assists > 0)
    .sort((a, b) => b.stats.assists - a.stats.assists);

  return (
    <div className="p-4 pb-24 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-display italic uppercase tracking-wider text-black">Campeonato</h2>
        <div className="bg-white p-1 rounded-none border-2 border-black flex shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
          <button
            onClick={() => setActiveTab('ranking')}
            className={clsx(
              "px-3 py-1 rounded-none text-[10px] uppercase tracking-widest font-bold transition-colors",
              activeTab === 'ranking' ? "bg-black text-white" : "text-gray-500 hover:bg-gray-100"
            )}
          >
            Estatísticas
          </button>
          <button
            onClick={() => setActiveTab('table')}
            className={clsx(
              "px-3 py-1 rounded-none text-[10px] uppercase tracking-widest font-bold transition-colors",
              activeTab === 'table' ? "bg-black text-white" : "text-gray-500 hover:bg-gray-100"
            )}
          >
            Tabela
          </button>
        </div>
      </div>

      {activeTab === 'ranking' ? (
        <div className="space-y-6">
          {/* Top Scorers */}
          <div className="bg-white rounded-none border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
            <div className="bg-black p-4 border-b-2 border-black flex items-center justify-between text-white">
              <h3 className="font-display italic uppercase tracking-wider text-xl flex items-center gap-2">
                <TrendingUp size={24} className="text-yellow-accent" /> Artilharia
              </h3>
              <span className="text-[10px] font-bold text-black bg-yellow-accent px-2 py-1 rounded-none uppercase tracking-widest">Gols</span>
            </div>
            
            <div className="divide-y-2 divide-gray-100">
              {topScorers.length > 0 ? (
                topScorers.map((player, index) => (
                  <div key={player.id} className="p-3 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={clsx(
                        "w-8 h-8 rounded-none flex items-center justify-center text-sm font-display italic border-2 border-black",
                        index === 0 ? "bg-yellow-accent text-black" : 
                        index === 1 ? "bg-gray-300 text-black" : 
                        index === 2 ? "bg-orange-400 text-black" : "bg-white text-gray-400"
                      )}>
                        {index + 1}
                      </div>
                      <div className="flex items-center gap-3">
                        {player.photo ? (
                          <img src={player.photo} alt={player.nickname} className="w-10 h-10 rounded-none object-cover border-2 border-black" referrerPolicy="no-referrer" />
                        ) : (
                          <div className="w-10 h-10 rounded-none bg-gray-100 flex items-center justify-center text-xs font-display italic text-gray-400 border-2 border-black">
                            {player.number || '#'}
                          </div>
                        )}
                        <div>
                          <p className="font-display italic uppercase tracking-wider text-black text-lg leading-none">{player.nickname}</p>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mt-1">{player.position}</p>
                        </div>
                      </div>
                    </div>
                    <div className="font-display italic text-3xl text-black">
                      {player.stats.goals}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <p className="text-sm font-bold uppercase tracking-widest">Nenhum gol registrado ainda.</p>
                  <p className="text-[10px] mt-1 uppercase tracking-widest">Edite os jogadores para adicionar gols.</p>
                </div>
              )}
            </div>
          </div>

          {/* Assists */}
          <div className="bg-white rounded-none border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
            <div className="bg-black p-4 border-b-2 border-black flex items-center justify-between text-white">
              <h3 className="font-display italic uppercase tracking-wider text-xl flex items-center gap-2">
                <Medal size={24} className="text-yellow-accent" /> Assistências
              </h3>
              <span className="text-[10px] font-bold text-black bg-yellow-accent px-2 py-1 rounded-none uppercase tracking-widest">Passes</span>
            </div>
            
            <div className="divide-y-2 divide-gray-100">
              {topAssists.length > 0 ? (
                topAssists.map((player, index) => (
                  <div key={player.id} className="p-3 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={clsx(
                        "w-8 h-8 rounded-none flex items-center justify-center text-sm font-display italic border-2 border-black",
                        index === 0 ? "bg-yellow-accent text-black" : 
                        index === 1 ? "bg-gray-300 text-black" : 
                        index === 2 ? "bg-orange-400 text-black" : "bg-white text-gray-400"
                      )}>
                        {index + 1}
                      </div>
                      <div className="flex items-center gap-3">
                        {player.photo ? (
                          <img src={player.photo} alt={player.nickname} className="w-10 h-10 rounded-none object-cover border-2 border-black" referrerPolicy="no-referrer" />
                        ) : (
                          <div className="w-10 h-10 rounded-none bg-gray-100 flex items-center justify-center text-xs font-display italic text-gray-400 border-2 border-black">
                            {player.number || player.nickname.charAt(0)}
                          </div>
                        )}
                        <div>
                          <p className="font-display italic uppercase tracking-wider text-black text-lg leading-none">{player.nickname}</p>
                        </div>
                      </div>
                    </div>
                    <div className="font-display italic text-3xl text-black">
                      {player.stats.assists}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <p className="text-sm font-bold uppercase tracking-widest">Nenhuma assistência registrada.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-center space-y-6">
          <div className="bg-black p-6 rounded-none border-2 border-black shadow-[4px_4px_0px_0px_rgba(226,255,0,1)]">
            <Trophy size={48} className="text-white" />
          </div>
          <div>
            <h3 className="font-display italic uppercase tracking-wider text-2xl text-black">Tabela em Breve</h3>
            <p className="text-gray-500 text-xs font-bold uppercase tracking-widest max-w-xs mx-auto mt-2">
              A funcionalidade de criar campeonatos e tabelas de jogos estará disponível na próxima atualização.
            </p>
          </div>
          <button className="bg-white border-2 border-gray-300 text-gray-400 px-6 py-3 rounded-none text-xs font-bold uppercase tracking-widest cursor-not-allowed flex items-center gap-2">
            <AlertCircle size={16} /> Em Desenvolvimento
          </button>
        </div>
      )}
    </div>
  );
}
