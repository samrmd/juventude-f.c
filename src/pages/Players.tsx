import React, { useState } from 'react';
import { useStore, Player, Position } from '../store/useStore';
import { Plus, Trash2, Edit2, User, Star } from 'lucide-react';
import { clsx } from 'clsx';

export default function Players() {
  const { players, addPlayer, deletePlayer, updatePlayer, isAdmin } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [nickname, setNickname] = useState('');
  const [position, setPosition] = useState<Position>('Meio-Campo');
  const [number, setNumber] = useState('');
  const [level, setLevel] = useState(3);
  const [goals, setGoals] = useState(0);
  const [assists, setAssists] = useState(0);
  const [photo, setPhoto] = useState<string | undefined>(undefined);

  const positions: Position[] = ['Goleiro', 'Zagueiro', 'Lateral', 'Meio-Campo', 'Atacante'];

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 300;
          const MAX_HEIGHT = 300;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          // Compress to JPEG with 0.7 quality to ensure small size
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          setPhoto(dataUrl);
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPlayer) {
      updatePlayer(editingPlayer.id, {
        name,
        nickname,
        position,
        number: parseInt(number) || 0,
        level,
        photo,
        stats: {
            ...editingPlayer.stats,
            goals: goals,
            assists: assists
        }
      });
    } else {
      addPlayer({
        name,
        nickname,
        position,
        number: parseInt(number) || 0,
        level,
        photo,
      });
    }
    closeModal();
  };

  const openModal = (player?: Player) => {
    if (player) {
      setEditingPlayer(player);
      setName(player.name);
      setNickname(player.nickname);
      setPosition(player.position);
      setNumber(player.number.toString());
      setLevel(player.level);
      setGoals(player.stats.goals);
      setAssists(player.stats.assists);
      setPhoto(player.photo);
    } else {
      setEditingPlayer(null);
      setName('');
      setNickname('');
      setPosition('Meio-Campo');
      setNumber('');
      setLevel(3);
      setGoals(0);
      setAssists(0);
      setPhoto(undefined);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingPlayer(null);
  };

  return (
    <div className="p-4 pb-24 space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-display italic uppercase tracking-wider text-black">Elenco</h2>
        {isAdmin && (
          <button
            onClick={() => openModal()}
            className="bg-black hover:bg-gray-900 text-white px-6 py-3 rounded-none flex items-center gap-2 text-sm font-bold transition-colors shadow-[4px_4px_0px_0px_rgba(226,255,0,1)] border-2 border-black uppercase tracking-widest"
          >
            <Plus size={18} /> Novo Jogador
          </button>
        )}
      </div>

      <div className="grid gap-4">
        {players.length === 0 ? (
          <div className="text-center py-12 text-gray-500 bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <User size={48} className="mx-auto mb-4 opacity-20" />
            <p className="font-bold uppercase tracking-widest">Nenhum jogador cadastrado.</p>
            <p className="text-xs uppercase tracking-widest mt-2">Adicione jogadores para começar.</p>
          </div>
        ) : (
          players.map((player) => (
            <div key={player.id} className="bg-white p-4 rounded-none border-2 border-black flex items-center justify-between shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] group hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(226,255,0,1)] transition-all">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-none bg-gray-100 flex items-center justify-center text-xl font-display italic text-gray-400 border-2 border-black relative">
                  {player.photo ? (
                    <img src={player.photo} alt={player.nickname} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <span>{player.number || '#'}</span>
                  )}
                  <div className="absolute -bottom-2 -right-2 bg-yellow-accent text-black text-[10px] font-bold px-1.5 py-0.5 border-2 border-black uppercase tracking-widest">
                    {player.position.substring(0, 3)}
                  </div>
                </div>
                <div className="pl-2">
                  <h3 className="font-display italic uppercase tracking-wider text-xl text-black leading-none mb-1">{player.nickname || player.name}</h3>
                  <div className="flex items-center gap-2 text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                    <span>{player.name}</span>
                    <span className="w-1 h-1 bg-gray-300 rounded-none"></span>
                    <div className="flex text-black">
                      {[...Array(player.level)].map((_, i) => (
                        <Star key={i} size={10} fill="currentColor" />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              {isAdmin && (
                <div className="flex items-center gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openModal(player)}
                    className="p-2 text-gray-400 hover:text-black hover:bg-yellow-accent transition-colors border-2 border-transparent hover:border-black"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Tem certeza que deseja excluir este jogador?')) {
                        deletePlayer(player.id);
                      }
                    }}
                    className="p-2 text-gray-400 hover:text-white hover:bg-red-600 transition-colors border-2 border-transparent hover:border-black"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 border border-gray-200 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              {editingPlayer ? 'Editar Jogador' : 'Novo Jogador'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-col items-center gap-4 mb-4">
                <div className="w-24 h-24 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden relative group">
                  {photo ? (
                    <img src={photo} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <User size={40} className="text-gray-300" />
                  )}
                  <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    <span className="text-white text-[10px] font-bold uppercase">Alterar</span>
                    <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                  </label>
                </div>
                {!photo && (
                   <label className="text-xs text-green-600 font-bold cursor-pointer hover:underline">
                     Adicionar Foto
                     <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                   </label>
                )}
              </div>
              <div>
                <label className="block text-xs text-gray-500 uppercase mb-1">Nome Completo</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-gray-900 focus:outline-none focus:border-green-600 transition-colors"
                  placeholder="Ex: João da Silva"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-500 uppercase mb-1">Apelido</label>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-gray-900 focus:outline-none focus:border-green-600 transition-colors"
                    placeholder="Ex: Joãozinho"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 uppercase mb-1">Número</label>
                  <input
                    type="number"
                    value={number}
                    onChange={(e) => setNumber(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-gray-900 focus:outline-none focus:border-green-600 transition-colors"
                    placeholder="10"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-500 uppercase mb-1">Posição</label>
                  <select
                    value={position}
                    onChange={(e) => setPosition(e.target.value as Position)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-gray-900 focus:outline-none focus:border-green-600 transition-colors appearance-none"
                  >
                    {positions.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 uppercase mb-1">Nível (1-5)</label>
                  <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg p-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setLevel(star)}
                        className={clsx(
                          'transition-colors',
                          star <= level ? 'text-yellow-500' : 'text-gray-300'
                        )}
                      >
                        <Star size={20} fill={star <= level ? 'currentColor' : 'none'} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {editingPlayer && (
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                    <div>
                        <label className="block text-xs text-gray-500 uppercase mb-1">Gols</label>
                        <input
                            type="number"
                            value={goals}
                            onChange={(e) => setGoals(parseInt(e.target.value) || 0)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-gray-900 focus:outline-none focus:border-green-600 transition-colors"
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-gray-500 uppercase mb-1">Assistências</label>
                        <input
                            type="number"
                            value={assists}
                            onChange={(e) => setAssists(parseInt(e.target.value) || 0)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-gray-900 focus:outline-none focus:border-green-600 transition-colors"
                        />
                    </div>
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-xl font-medium transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold transition-colors shadow-lg shadow-green-900/20"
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
