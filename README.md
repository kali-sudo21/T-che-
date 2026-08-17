# 𝕊𝕎 𝔽𝕠𝕔𝕦𝕤 • Smart Work Focus

> Application Mobile & Web de Gestion des Tâches Haute Performance et Minuteur Pomodoro Adaptatif Haute Horlogerie (Style Rolex).

---

## 🌟 Fonctionnalités

- **Tableau de Bord Modulaire & Hiérarchie SW Focus** : Priorités P1 (Vital & Sommeil), P2 (Important & Stratégique), P3 (Routine & Secondaire).
- **Minuteur Rolex Haute Horlogerie** : 3 modèles de boîtier (*Oyster Fluted*, *Cosmograph Chrono*, *Cellini Master*), 3 thèmes de cadran (*Or Royal & Obsidian*, *Émeraude & Acier 904L*, *Bleu Céleste*), retardateur 3s et tic-tac mécanique via Web Audio API.
- **Moteur Pomodoro Adaptatif Intelligent** :
  - **Sommeil Réparateur** (ex: 22:00 - 05:00) : Bloc continu de 7h (420 min) sans coupure + alarme de réveil douce.
  - **Smart 45 min** (ex: 11:30 - 12:15) : Découpage automatique en 20m focus + 5m pause + 20m focus.
  - **Sprint Court (< 40 min)** : Bloc direct sans coupure.
  - **Tâche Longue (≥ 60 min)** : Enchaînement de cycles 25m focus / 5m pause.
- **Alertes et Notifications** : Alerte sonore 1 minute avant le début des tâches programmées et carillons de sonnerie Westminster.
- **Widgets Persistants** : Météo avec géolocalisation GPS, Podomètre / compteur de pas avec détection de mouvement, horloge locale et rituels de micro-habitudes (eau, méditation, yeux).
- **Statistiques Hebdomadaires** : Graphiques d'activité et export/import de sauvegarde JSON.
- **Compatibilité 100% Hors Ligne** : Stockage local persistant `localStorage` et intégration Android PWA / WebAPK.

---

## 🚀 Démarrage Rapide (GitHub Codespaces / Local)

### 1. Installation des dépendances
```bash
npm install
```

### 2. Lancement en mode développement
```bash
npm run dev
```
L'application sera accessible sur `http://localhost:3000`.

### 3. Construction pour la production
```bash
npm run build
```

---

## 🛠️ Stack Technique

- **Frontend** : React 19, TypeScript, Tailwind CSS
- **Icônes** : Lucide React
- **Animations & Sons** : Web Audio API native (synthétiseur de sons haute fidélité), Canvas Confetti
- **Build Tool** : Vite
