import React, { useState, useRef } from 'react';
import { useStore, Player } from '../store/useStore';
import { DndContext, useDraggable, useDroppable, DragEndEvent, useSensor, useSensors, PointerSensor, TouchSensor } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Share2, Download, Users } from 'lucide-react';
import html2canvas from 'html2canvas';
import { clsx } from 'clsx';

// Draggable Player Component
const DraggablePlayer: React.FC<{ player: Player; isOnField?: boolean }> = ({ player, isOnField }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: player.id,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={clsx(
        'cursor-grab active:cursor-grabbing flex flex-col items-center justify-center transition-transform touch-none',
        isOnField ? 'absolute z-10' : 'w-full bg-white p-2 rounded-lg border border-gray-200 flex-row gap-3 mb-2 relative shadow-sm'
      )}
    >
      <div
        className={clsx(
          'rounded-none flex items-center justify-center font-display italic text-white border-2 border-black shadow-md overflow-hidden',
          isOnField ? 'w-12 h-12 text-sm bg-black' : 'w-10 h-10 text-xs bg-gray-800'
        )}
      >
        {player.photo ? (
          <img src={player.photo} alt={player.nickname} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
        ) : (
          player.number || '#'
        )}
      </div>
      <span
        className={clsx(
          'font-bold uppercase tracking-widest truncate max-w-full text-center',
          isOnField ? 'text-[10px] bg-black text-white px-1.5 py-0.5 mt-1 border border-gray-800' : 'text-sm text-gray-900'
        )}
      >
        {player.nickname || player.name}
      </span>
    </div>
  );
};

// Droppable Slot Component
const FieldSlot: React.FC<{ id: string; children?: React.ReactNode; position: { top: string; left: string } }> = ({ id, children, position }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: id,
  });

  return (
    <div
      ref={setNodeRef}
      className={clsx(
        'absolute w-16 h-16 -ml-8 -mt-8 rounded-none border-2 border-dashed flex items-center justify-center transition-colors',
        isOver ? 'border-yellow-accent bg-[rgba(226,255,0,0.2)]' : 'border-[rgba(255,255,255,0.2)] bg-[rgba(255,255,255,0.05)]'
      )}
      style={{ top: position.top, left: position.left }}
    >
      {children}
    </div>
  );
};

export default function Lineup() {
  const { players, isAdmin } = useStore();
  const [formation, setFormation] = useState<'7' | '9' | '11' | '4-4-2' | '4-3-3' | '4-2-4'>('7');
  const [lineup, setLineup] = useState<{ [slotId: string]: string }>({}); // slotId -> playerId
  const fieldRef = useRef<HTMLDivElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250,
        tolerance: 5,
      },
    })
  );

  // Define slots for different formations (percentages for responsiveness)
  const formations = {
    '7': [
      { id: 'gk', top: '85%', left: '50%' }, // GK
      { id: 'def1', top: '65%', left: '30%' }, // DEF
      { id: 'def2', top: '65%', left: '70%' }, // DEF
      { id: 'mid1', top: '45%', left: '50%' }, // MID
      { id: 'mid2', top: '30%', left: '20%' }, // WING
      { id: 'mid3', top: '30%', left: '80%' }, // WING
      { id: 'fwd1', top: '15%', left: '50%' }, // FWD
    ],
    '9': [
      { id: 'gk', top: '88%', left: '50%' },
      { id: 'def1', top: '70%', left: '25%' },
      { id: 'def2', top: '70%', left: '50%' },
      { id: 'def3', top: '70%', left: '75%' },
      { id: 'mid1', top: '45%', left: '30%' },
      { id: 'mid2', top: '45%', left: '70%' },
      { id: 'mid3', top: '30%', left: '50%' },
      { id: 'fwd1', top: '15%', left: '35%' },
      { id: 'fwd2', top: '15%', left: '65%' },
    ],
    '11': [
      { id: 'gk', top: '90%', left: '50%' },
      { id: 'def1', top: '75%', left: '20%' },
      { id: 'def2', top: '75%', left: '40%' },
      { id: 'def3', top: '75%', left: '60%' },
      { id: 'def4', top: '75%', left: '80%' },
      { id: 'mid1', top: '50%', left: '30%' },
      { id: 'mid2', top: '50%', left: '50%' },
      { id: 'mid3', top: '50%', left: '70%' },
      { id: 'fwd1', top: '25%', left: '20%' },
      { id: 'fwd2', top: '25%', left: '50%' },
      { id: 'fwd3', top: '25%', left: '80%' },
    ],
    '4-4-2': [
      { id: 'gk', top: '90%', left: '50%' },
      { id: 'def1', top: '75%', left: '20%' },
      { id: 'def2', top: '75%', left: '40%' },
      { id: 'def3', top: '75%', left: '60%' },
      { id: 'def4', top: '75%', left: '80%' },
      { id: 'mid1', top: '50%', left: '20%' },
      { id: 'mid2', top: '50%', left: '40%' },
      { id: 'mid3', top: '50%', left: '60%' },
      { id: 'mid4', top: '50%', left: '80%' },
      { id: 'fwd1', top: '25%', left: '35%' },
      { id: 'fwd2', top: '25%', left: '65%' },
    ],
    '4-3-3': [
      { id: 'gk', top: '90%', left: '50%' },
      { id: 'def1', top: '75%', left: '20%' },
      { id: 'def2', top: '75%', left: '40%' },
      { id: 'def3', top: '75%', left: '60%' },
      { id: 'def4', top: '75%', left: '80%' },
      { id: 'mid1', top: '50%', left: '30%' },
      { id: 'mid2', top: '50%', left: '50%' },
      { id: 'mid3', top: '50%', left: '70%' },
      { id: 'fwd1', top: '25%', left: '20%' },
      { id: 'fwd2', top: '25%', left: '50%' },
      { id: 'fwd3', top: '25%', left: '80%' },
    ],
    '4-2-4': [
      { id: 'gk', top: '90%', left: '50%' },
      { id: 'def1', top: '75%', left: '20%' },
      { id: 'def2', top: '75%', left: '40%' },
      { id: 'def3', top: '75%', left: '60%' },
      { id: 'def4', top: '75%', left: '80%' },
      { id: 'mid1', top: '50%', left: '35%' },
      { id: 'mid2', top: '50%', left: '65%' },
      { id: 'fwd1', top: '25%', left: '20%' },
      { id: 'fwd2', top: '25%', left: '40%' },
      { id: 'fwd3', top: '25%', left: '60%' },
      { id: 'fwd4', top: '25%', left: '80%' },
    ],
  };

  const currentSlots = formations[formation];

  const [attendance, setAttendance] = useState<{ [playerId: string]: 'confirmed' | 'declined' | 'maybe' }>({});
  const [viewMode, setViewMode] = useState<'lineup' | 'attendance'>('lineup');

  // Load attendance from local storage on mount
  React.useEffect(() => {
    const saved = localStorage.getItem('meu-time-attendance');
    if (saved) {
      setAttendance(JSON.parse(saved));
    }
  }, []);

  // Save attendance
  const updateAttendance = (playerId: string, status: 'confirmed' | 'declined' | 'maybe') => {
    const newAttendance = { ...attendance, [playerId]: status };
    setAttendance(newAttendance);
    localStorage.setItem('meu-time-attendance', JSON.stringify(newAttendance));
  };

  // Filter players for lineup (only confirmed or maybe)
  const availablePlayers = players.filter(p => {
    const status = attendance[p.id];
    return status === 'confirmed' || status === 'maybe';
  });

  // Get players not in lineup (from available ones)
  const lineupPlayerIds = Object.values(lineup);
  const benchPlayers = availablePlayers.filter((p) => !lineupPlayerIds.includes(p.id));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over) {
      // If dropped on a slot
      const slotId = over.id as string;
      const playerId = active.id as string;

      // Remove player from previous slot if any
      const newLineup = { ...lineup };
      Object.keys(newLineup).forEach((key) => {
        if (newLineup[key] === playerId) delete newLineup[key];
      });

      // Assign to new slot
      newLineup[slotId] = playerId;
      setLineup(newLineup);
    } else {
      // If dropped outside (bench), remove from lineup
      const playerId = active.id as string;
      const newLineup = { ...lineup };
      let removed = false;
      Object.keys(newLineup).forEach((key) => {
        if (newLineup[key] === playerId) {
          delete newLineup[key];
          removed = true;
        }
      });
      if (removed) setLineup(newLineup);
    }
  };

  const downloadImage = async () => {
    if (fieldRef.current) {
      const canvas = await html2canvas(fieldRef.current, {
        backgroundColor: '#000000',
        scale: 2,
      });
      const link = document.createElement('a');
      link.download = 'meu-time-escalacao.png';
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  const shareToWhatsapp = () => {
    const text = `Confira a escalação do nosso time! ⚽`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'confirmed': return '✅';
      case 'declined': return '❌';
      case 'maybe': return '⏳';
      default: return '⚪';
    }
  };

  return (
    <DndContext sensors={isAdmin ? sensors : []} onDragEnd={handleDragEnd}>
      <div className="flex flex-col h-full p-4 gap-4 pb-24">
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-display italic uppercase tracking-wider text-black">
            {viewMode === 'lineup' ? 'Escalação' : 'Lista de Presença'}
          </h2>
          <div className="flex gap-2 items-center">
            {viewMode === 'lineup' && (
              <select
                value={formation}
                onChange={(e) => setFormation(e.target.value as any)}
                className="bg-white text-black font-bold uppercase tracking-widest text-xs border-2 border-black rounded-none px-2 py-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] h-9"
              >
                <option value="7">Society (7)</option>
                <option value="9">Campo (9)</option>
                <option value="11">Campo (11)</option>
                <option value="4-4-2">4-4-2</option>
                <option value="4-3-3">4-3-3</option>
                <option value="4-2-4">4-2-4</option>
              </select>
            )}
            <button
              onClick={() => setViewMode(viewMode === 'lineup' ? 'attendance' : 'lineup')}
              className="bg-black text-white px-3 py-1 rounded-none text-[10px] font-bold uppercase tracking-widest hover:bg-gray-900 border-2 border-black shadow-[2px_2px_0px_0px_rgba(226,255,0,1)]"
            >
              {viewMode === 'lineup' ? 'Ver Lista' : 'Ver Campo'}
            </button>
            {viewMode === 'lineup' && (
              <>
                <button onClick={downloadImage} className="p-2 bg-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rounded-none text-black hover:bg-gray-100">
                  <Download size={18} />
                </button>
                <button onClick={shareToWhatsapp} className="p-2 bg-yellow-accent border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rounded-none text-black hover:bg-yellow-400">
                  <Share2 size={18} />
                </button>
              </>
            )}
          </div>
        </div>

        {viewMode === 'attendance' ? (
          <div className="bg-white rounded-none p-6 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-display italic uppercase tracking-wider text-xl text-black">Confirmar Presença</h3>
              <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
                <span className="text-black text-lg font-display italic mr-1">{Object.values(attendance).filter(s => s === 'confirmed').length}</span> Confirmados
              </div>
            </div>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto">
              {players.map(player => (
                <div key={player.id} className="flex items-center justify-between p-3 bg-white rounded-none border-2 border-gray-100 hover:border-black transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-none bg-gray-100 flex items-center justify-center text-sm font-display italic text-gray-400 border border-gray-200">
                      {player.number || '#'}
                    </div>
                    <span className="font-bold uppercase tracking-widest text-sm text-black">{player.nickname}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => isAdmin && updateAttendance(player.id, 'confirmed')}
                      disabled={!isAdmin}
                      className={clsx("p-2 rounded-none transition-colors border-2", attendance[player.id] === 'confirmed' ? "bg-black text-white border-black" : "bg-white text-gray-400 border-gray-200 hover:border-black", !isAdmin && "opacity-50 cursor-not-allowed")}
                    >
                      ✅
                    </button>
                    <button
                      onClick={() => isAdmin && updateAttendance(player.id, 'maybe')}
                      disabled={!isAdmin}
                      className={clsx("p-2 rounded-none transition-colors border-2", attendance[player.id] === 'maybe' ? "bg-yellow-accent text-black border-black" : "bg-white text-gray-400 border-gray-200 hover:border-black", !isAdmin && "opacity-50 cursor-not-allowed")}
                    >
                      ⏳
                    </button>
                    <button
                      onClick={() => isAdmin && updateAttendance(player.id, 'declined')}
                      disabled={!isAdmin}
                      className={clsx("p-2 rounded-none transition-colors border-2", attendance[player.id] === 'declined' ? "bg-red-600 text-white border-red-600" : "bg-white text-gray-400 border-gray-200 hover:border-black", !isAdmin && "opacity-50 cursor-not-allowed")}
                    >
                      ❌
                    </button>
                  </div>
                </div>
              ))}
              {players.length === 0 && <p className="text-center text-gray-500 py-4">Cadastre jogadores primeiro.</p>}
            </div>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-4 h-full">

            {/* Field */}
            <div
              ref={fieldRef}
              className="relative w-full aspect-[3/4] lg:aspect-[4/3] bg-black rounded-none border-4 border-white shadow-[8px_8px_0px_0px_rgba(226,255,0,1)] overflow-hidden mx-auto max-w-md lg:max-w-2xl"
            >
              {/* Field Markings */}
              <div className="absolute inset-4 border-2 border-white/30 rounded-none pointer-events-none"></div>
              <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white/30 -translate-y-1/2 pointer-events-none"></div>
              <div className="absolute top-1/2 left-1/2 w-24 h-24 border-2 border-white/30 rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
              <div className="absolute top-0 left-1/2 w-32 h-16 border-2 border-t-0 border-white/30 rounded-b-full -translate-x-1/2 pointer-events-none"></div>
              <div className="absolute bottom-0 left-1/2 w-32 h-16 border-2 border-b-0 border-white/30 rounded-t-full -translate-x-1/2 pointer-events-none"></div>

              {/* Slots */}
              {currentSlots.map((slot) => {
                const playerId = lineup[slot.id];
                const player = players.find((p) => p.id === playerId);
                return (
                  <FieldSlot key={slot.id} id={slot.id} position={slot}>
                    {player && <DraggablePlayer player={player} isOnField />}
                  </FieldSlot>
                );
              })}
            </div>

            {/* Bench */}
            <div className="flex-1 bg-white rounded-none p-4 border-2 border-black overflow-y-auto min-h-[200px] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Users size={18} /> Disponíveis ({benchPlayers.length})
              </h3>
              <div className="space-y-3">
                {benchPlayers.map((player) => (
                  <DraggablePlayer key={player.id} player={player} />
                ))}
                {benchPlayers.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">Ninguém no banco.</p>
                    <button onClick={() => setViewMode('attendance')} className="text-black text-xs font-bold uppercase tracking-widest underline hover:text-yellow-accent">
                      Ver Lista de Presença
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </DndContext>
  );
}
