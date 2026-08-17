import React from 'react';
import { Smartphone, Download, CheckCircle, ShieldCheck, QrCode, Sparkles, X, Layers } from 'lucide-react';

interface ApkInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ApkInstallModal: React.FC<ApkInstallModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const handleDownloadAppBundle = () => {
    const manifestJson = {
      name: "SW Focus • Smart Work Focus",
      short_name: "SW Focus",
      start_url: "/",
      display: "standalone",
      background_color: "#0c0a09",
      theme_color: "#0d1117",
      orientation: "portrait-primary",
      icons: [
        {
          src: "/icon-512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "any maskable"
        }
      ]
    };

    const blob = new Blob([JSON.stringify(manifestJson, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'manifest.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4" id="apk-install-modal">
      <div className="bg-stone-900 border border-amber-500/40 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-5 animate-scaleIn max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-stone-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-cinzel font-bold text-stone-100">
                Installation Mobile Android • 𝕊𝕎 𝔽𝕠𝕔𝕦𝕤
              </h3>
              <p className="text-xs text-amber-400/80 font-semibold">
                Application Hors Ligne & Haute Horlogerie
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-stone-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3 Step Android Installation instructions */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-stone-300 uppercase tracking-wider">
            Comment installer sur votre smartphone Android :
          </h4>

          <div className="p-3.5 rounded-2xl bg-stone-950 border border-stone-800 space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <span className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center text-[11px]">1</span>
              <span>Ouvrez le menu de votre navigateur (Chrome / Brave)</span>
            </div>
            <p className="text-[11px] text-stone-400 pl-7">
              Appuyez sur les trois points verticaux en haut à droite de l'écran.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-stone-950 border border-stone-800 space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <span className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center text-[11px]">2</span>
              <span>Sélectionnez "Installer l'application" ou "Ajouter à l'écran d'accueil"</span>
            </div>
            <p className="text-[11px] text-stone-400 pl-7">
              Le système Android génère automatiquement un APK natif WebAPK sécurisé avec icône et lancement plein écran.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-stone-950 border border-stone-800 space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-[11px]">3</span>
              <span>Prêt pour utilisation 100% Hors Ligne !</span>
            </div>
            <p className="text-[11px] text-stone-400 pl-7">
              Toutes les données, minuteurs Rolex, alertes sonores et widgets fonctionnent sans connexion internet.
            </p>
          </div>
        </div>

        {/* Feature Checkpoints */}
        <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] text-stone-300 border-t border-stone-800">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Stockage local privé</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-amber-400" />
            <span>Synthèse audio sans délai</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-stone-800">
          <button
            onClick={handleDownloadAppBundle}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Télécharger Manifest PWA</span>
          </button>

          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-bold text-xs shadow-lg shadow-amber-500/20 hover:scale-105 active:scale-95 transition-all"
          >
            J'ai compris
          </button>
        </div>
      </div>
    </div>
  );
};
