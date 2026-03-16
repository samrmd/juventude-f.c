import React from 'react';
import { Download, Share, PlusSquare, MoreVertical } from 'lucide-react';

export default function Install() {
  return (
    <div className="p-4 pb-24 space-y-6 max-w-md mx-auto">
      <div className="text-center space-y-2">
        <div className="bg-black w-20 h-20 rounded-none flex items-center justify-center mx-auto mb-6 border-2 border-black shadow-[4px_4px_0px_0px_rgba(226,255,0,1)]">
          <Download className="text-white" size={40} />
        </div>
        <h2 className="text-3xl font-display italic uppercase tracking-wider text-black">Instalar Aplicativo</h2>
        <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">
          Adicione o JUVENTUDE F.C à tela inicial do seu celular para usar como um aplicativo nativo.
        </p>
      </div>

      <div className="bg-white rounded-none p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] border-2 border-black space-y-8">
        <div className="bg-black p-4 rounded-none border-2 border-black text-sm text-white">
          <h4 className="font-display italic uppercase tracking-wider text-xl mb-2 flex items-center gap-2 text-yellow-accent">ℹ️ Onde está o arquivo APK?</h4>
          <p className="font-bold tracking-wide">
            Este é um <strong className="text-yellow-accent">Aplicativo Web Progressivo (PWA)</strong> moderno. Ele não precisa de um arquivo APK para ser instalado.
            Ao seguir os passos abaixo, ele será instalado diretamente pelo seu navegador, ocupando menos espaço e atualizando automaticamente.
          </p>
        </div>

        {/* iOS Instructions */}
        <div className="space-y-4">
          <h3 className="font-display italic uppercase tracking-wider text-2xl text-black flex items-center gap-2">
            <span className="text-3xl">🍎</span> iPhone / iPad (iOS)
          </h3>
          <ol className="space-y-6 text-sm text-gray-600 font-bold tracking-wide">
            <li className="flex items-start gap-4">
              <span className="bg-black text-white w-8 h-8 rounded-none flex items-center justify-center font-display italic text-lg shrink-0 mt-0.5 border-2 border-black shadow-[2px_2px_0px_0px_rgba(226,255,0,1)]">1</span>
              <div>
                Toque no botão <span className="font-black text-black uppercase">Compartilhar</span> na barra inferior do Safari.
                <div className="mt-3 p-3 bg-white rounded-none border-2 border-black inline-block shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  <Share size={24} className="text-black" />
                </div>
              </div>
            </li>
            <li className="flex items-start gap-4">
              <span className="bg-black text-white w-8 h-8 rounded-none flex items-center justify-center font-display italic text-lg shrink-0 mt-0.5 border-2 border-black shadow-[2px_2px_0px_0px_rgba(226,255,0,1)]">2</span>
              <div>
                Role para baixo e toque em <span className="font-black text-black uppercase">Adicionar à Tela de Início</span>.
                <div className="mt-3 p-3 bg-white rounded-none border-2 border-black inline-flex items-center gap-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  <PlusSquare size={24} className="text-black" />
                  <span className="uppercase tracking-widest text-xs font-black text-black">Adicionar à Tela de Início</span>
                </div>
              </div>
            </li>
            <li className="flex items-start gap-4">
              <span className="bg-black text-white w-8 h-8 rounded-none flex items-center justify-center font-display italic text-lg shrink-0 mt-0.5 border-2 border-black shadow-[2px_2px_0px_0px_rgba(226,255,0,1)]">3</span>
              <div>
                Toque em <span className="font-black text-black uppercase">Adicionar</span> no canto superior direito.
              </div>
            </li>
          </ol>
        </div>

        <div className="border-t-2 border-black my-6"></div>

        {/* Android Instructions */}
        <div className="space-y-4">
          <h3 className="font-display italic uppercase tracking-wider text-2xl text-black flex items-center gap-2">
            <span className="text-3xl">🤖</span> Android (Chrome)
          </h3>
          <ol className="space-y-6 text-sm text-gray-600 font-bold tracking-wide">
            <li className="flex items-start gap-4">
              <span className="bg-black text-white w-8 h-8 rounded-none flex items-center justify-center font-display italic text-lg shrink-0 mt-0.5 border-2 border-black shadow-[2px_2px_0px_0px_rgba(226,255,0,1)]">1</span>
              <div>
                Toque no menu de três pontos no canto superior direito do Chrome.
                <div className="mt-3 p-3 bg-white rounded-none border-2 border-black inline-block shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  <MoreVertical size={24} className="text-black" />
                </div>
              </div>
            </li>
            <li className="flex items-start gap-4">
              <span className="bg-black text-white w-8 h-8 rounded-none flex items-center justify-center font-display italic text-lg shrink-0 mt-0.5 border-2 border-black shadow-[2px_2px_0px_0px_rgba(226,255,0,1)]">2</span>
              <div>
                Selecione <span className="font-black text-black uppercase">Instalar aplicativo</span> ou <span className="font-black text-black uppercase">Adicionar à tela inicial</span>.
              </div>
            </li>
            <li className="flex items-start gap-4">
              <span className="bg-black text-white w-8 h-8 rounded-none flex items-center justify-center font-display italic text-lg shrink-0 mt-0.5 border-2 border-black shadow-[2px_2px_0px_0px_rgba(226,255,0,1)]">3</span>
              <div>
                Confirme tocando em <span className="font-black text-black uppercase">Instalar</span>.
              </div>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
