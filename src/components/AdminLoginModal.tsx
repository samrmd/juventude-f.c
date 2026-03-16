import React, { useState } from 'react';
import { auth } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { X } from 'lucide-react';

interface Props {
  onClose: () => void;
}

export default function AdminLoginModal({ onClose }: Props) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (login !== 'JUVE') {
      setError('Login incorreto.');
      return;
    }

    if (password !== 'juve2017') {
      setError('Senha incorreta.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await signInWithEmailAndPassword(auth, 'juve@juventudefc.com', password);
      onClose();
    } catch (err: any) {
      try {
        // Se a conta não existir, tenta criar
        await createUserWithEmailAndPassword(auth, 'juve@juventudefc.com', password);
        onClose();
      } catch (createErr: any) {
        console.error(createErr);
        if (createErr.code === 'auth/operation-not-allowed') {
          setError('O login por Email/Senha não está ativado no Firebase. Siga as instruções no chat para ativar.');
        } else {
          setError('Erro ao autenticar: ' + createErr.message);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-white rounded-none w-full max-w-sm overflow-hidden shadow-[8px_8px_0px_0px_rgba(226,255,0,1)] border-2 border-black">
        <div className="p-4 bg-black text-white flex justify-between items-center border-b-2 border-black">
          <h2 className="text-xl font-display italic uppercase tracking-wider text-yellow-accent">Acesso Administrador</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-800 rounded-none transition-colors">
            <X size={24} className="text-white" />
          </button>
        </div>

        <form onSubmit={handleLogin} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-none border-2 border-red-600 text-sm font-bold uppercase tracking-widest">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-black mb-2">Login</label>
            <input
              type="text"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              className="w-full p-3 border-2 border-gray-300 rounded-none focus:ring-0 focus:border-black font-bold text-black transition-colors"
              placeholder="DIGITE O LOGIN"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-black mb-2">Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 border-2 border-gray-300 rounded-none focus:ring-0 focus:border-black font-bold text-black transition-colors"
              placeholder="DIGITE A SENHA"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black hover:bg-yellow-accent hover:text-black text-white font-display italic uppercase tracking-wider text-xl py-4 px-4 rounded-none transition-colors disabled:opacity-50 border-2 border-black"
          >
            {loading ? 'ENTRANDO...' : 'ENTRAR'}
          </button>
        </form>
      </div>
    </div>
  );
}
