import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Home, LayoutDashboard, Rocket, Folder, ClipboardList, Calendar, 
  FileText, BarChart, FileOutput, Camera, Bell, Users, FolderOpen, 
  Settings, HelpCircle, Search, ArrowUp, Info, AlertTriangle, CheckCircle2, ChevronRight, Lightbulb
} from 'lucide-react';
import { Logo } from './Logo';
import { BRANDING } from '../config/branding';

interface DocumentationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SECTIONS = [
  { id: 'presentation', title: 'Présentation', icon: Home },
  { id: 'tableau-de-bord', title: 'Tableau de bord', icon: LayoutDashboard },
  { id: 'projets', title: 'Gestion des projets', icon: Folder },
  { id: 'boq', title: 'Bordereau des Prix', icon: ClipboardList },
  { id: 'planning', title: 'Planning', icon: Calendar },
  { id: 'suivi-quotidien', title: 'Suivi Quotidien', icon: FileText },
  { id: 'analyses', title: 'Analyses', icon: BarChart },
  { id: 'rapports', title: 'Rapports', icon: FileOutput },
  { id: 'photos', title: 'Photos', icon: Camera },
  { id: 'notifications', title: 'Notifications', icon: Bell },
  { id: 'intervenants', title: 'Intervenants', icon: Users },
  { id: 'documents', title: 'Documents', icon: FolderOpen },
  { id: 'parametres', title: 'Paramètres', icon: Settings },
  { id: 'faq', title: 'Questions fréquentes', icon: HelpCircle },
];

const Callout = ({ type, title, children }: { type: 'info' | 'warning' | 'success' | 'tip', title?: string, children: React.ReactNode }) => {
  const styles = {
    info: 'bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/20 text-blue-800 dark:text-blue-300',
    warning: 'bg-orange-50 dark:bg-orange-500/10 border-orange-200 dark:border-orange-500/20 text-orange-800 dark:text-orange-300',
    success: 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20 text-emerald-800 dark:text-emerald-300',
    tip: 'bg-purple-50 dark:bg-purple-500/10 border-purple-200 dark:border-purple-500/20 text-purple-800 dark:text-purple-300'
  };
  
  const icons = {
    info: <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />,
    warning: <AlertTriangle className="w-5 h-5 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />,
    success: <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />,
    tip: <Lightbulb className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
  };

  return (
    <div className={`flex gap-3 p-4 rounded-xl border my-6 shadow-sm ${styles[type]}`}>
      {icons[type]}
      <div>
        {title && <h4 className="font-semibold mb-1">{title}</h4>}
        <div className="text-sm leading-relaxed opacity-90">{children}</div>
      </div>
    </div>
  );
};

export function DocumentationModal({ isOpen, onClose }: DocumentationModalProps) {
  const [activeSection, setActiveSection] = useState(SECTIONS[0].id);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleScroll = () => {
      if (!contentRef.current) return;
      
      const { scrollTop, scrollHeight, clientHeight } = contentRef.current;
      const progress = (scrollTop / (scrollHeight - clientHeight)) * 100;
      setScrollProgress(progress);
      setShowBackToTop(scrollTop > 400);

      const sections = SECTIONS.map(s => document.getElementById(s.id));
      let current = SECTIONS[0].id;
      
      for (const section of sections) {
        if (section) {
          const rect = section.getBoundingClientRect();
          // Offset relative to the scroll container
          if (rect.top <= 200) {
            current = section.id;
          }
        }
      }
      setActiveSection(current);
    };

    const container = contentRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
    }
    
    return () => {
      if (container) {
        container.removeEventListener('scroll', handleScroll);
      }
    };
  }, [isOpen]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element && contentRef.current) {
      const containerTop = contentRef.current.getBoundingClientRect().top;
      const elementTop = element.getBoundingClientRect().top;
      const offset = elementTop - containerTop + contentRef.current.scrollTop - 40;
      
      contentRef.current.scrollTo({
        top: offset,
        behavior: 'smooth'
      });
    }
  };

  const scrollToTop = () => {
    if (contentRef.current) {
      contentRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm p-4 sm:p-6 md:p-8 lg:p-12 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#121212] w-full max-w-[1400px] h-full max-h-[90vh] rounded-[20px] shadow-2xl overflow-hidden flex flex-col relative border border-slate-200 dark:border-[#333333]">
        
        {/* Progress Bar */}
        <div 
          className="absolute top-0 left-0 h-1 bg-blue-600 dark:bg-blue-500 z-50 transition-all duration-150 rounded-tl-[20px]"
          style={{ width: `${scrollProgress}%` }}
        />

        {/* Header */}
        <div className="flex items-center justify-between p-4 md:px-8 md:py-5 border-b border-slate-200 dark:border-[#333333] shrink-0 bg-white/80 dark:bg-[#121212]/80 backdrop-blur-md z-40 sticky top-0">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-xl">
              <Logo className="w-8 h-8 text-blue-600 dark:text-blue-500" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">Guide d'utilisation</h2>
              <p className="text-sm text-slate-500 dark:text-dark-text-secondary">Documentation officielle de CivilTrack Pro</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-[#252525] dark:hover:bg-[#333333] text-slate-600 dark:text-dark-text-secondary rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="hidden lg:flex flex-col w-72 shrink-0 border-r border-slate-200 dark:border-[#333333] bg-slate-50/50 dark:bg-[#181818]/50 p-4 overflow-y-auto custom-scrollbar">
            <nav className="space-y-1 mt-2">
              {SECTIONS.map((section) => {
                const Icon = section.icon;
                const isActive = activeSection === section.id;
                return (
                  <button
                    key={section.id}
                    onClick={() => scrollToSection(section.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left
                      ${isActive 
                        ? 'bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400 shadow-sm' 
                        : 'text-slate-600 dark:text-dark-text-secondary hover:bg-slate-200/50 dark:hover:bg-[#252525] hover:text-slate-900 dark:hover:text-white'
                      }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-dark-text-placeholder'}`} />
                    {section.title}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Scrollable Documentation */}
          <div 
            ref={contentRef}
            className="flex-1 overflow-y-auto p-6 md:p-10 lg:p-12 custom-scrollbar relative bg-white dark:bg-[#121212]"
          >
            <div className="max-w-4xl mx-auto pb-20">
              
              {/* Introduction Card */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-[#1a1c23] dark:to-[#1a1f2e] border border-blue-100 dark:border-blue-900/30 p-8 md:p-12 rounded-3xl mb-16 shadow-sm">
                <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-4 tracking-tight">Bienvenue dans la documentation officielle de CivilTrack Pro.</h1>
                <p className="text-lg text-slate-700 dark:text-dark-text-secondary leading-relaxed mb-6">
                  {BRANDING.appName} est une plateforme professionnelle de gestion de projets de construction, conçue spécifiquement pour les ingénieurs, les entrepreneurs, les bureaux d'études et les maîtres d'ouvrage.
                </p>
                <div className="grid sm:grid-cols-2 gap-6 mt-8">
                  <div className="bg-white/60 dark:bg-[#252525]/60 backdrop-blur p-5 rounded-2xl border border-white/50 dark:border-[#333333]">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center mb-3">
                      <Rocket className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-slate-900 dark:text-white mb-2">Objectifs</h4>
                    <p className="text-sm text-slate-600 dark:text-dark-text-secondary">Simplifier la planification, centraliser le suivi de chantier et générer des rapports automatisés fiables.</p>
                  </div>
                  <div className="bg-white/60 dark:bg-[#252525]/60 backdrop-blur p-5 rounded-2xl border border-white/50 dark:border-[#333333]">
                    <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center mb-3">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-slate-900 dark:text-white mb-2">Bénéfices</h4>
                    <p className="text-sm text-slate-600 dark:text-dark-text-secondary">Gain de temps considérable, réduction des erreurs de saisie et prise de décision basée sur des données en temps réel.</p>
                  </div>
                </div>
              </div>

              <div className="space-y-24 text-slate-700 dark:text-dark-text-primary leading-relaxed">
                
                {/* SECTION: Présentation */}
                <section id="presentation" className="scroll-mt-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl shadow-sm">
                      <Home className="w-6 h-6" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Présentation</h2>
                  </div>
                  <p className="text-lg mb-4">
                    La navigation dans CivilTrack Pro est pensée pour être intuitive. Le menu latéral vous donne accès à l'ensemble des modules de l'application, du tableau de bord global jusqu'aux paramètres spécifiques.
                  </p>
                  <Callout type="tip" title="Astuce">
                    Sur les petits écrans ou sur tablette, le menu latéral peut être replié pour offrir plus d'espace de travail. Utilisez l'icône de menu en haut à gauche pour le basculer.
                  </Callout>
                </section>

                <hr className="border-slate-200 dark:border-[#333333]" />

                {/* SECTION: Tableau de bord */}
                <section id="tableau-de-bord" className="scroll-mt-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-xl shadow-sm">
                      <LayoutDashboard className="w-6 h-6" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Tableau de bord</h2>
                  </div>
                  <p className="text-lg mb-4">Le tableau de bord est le centre névralgique de votre espace de travail. Il agrège les données de l'ensemble de vos projets pour vous offrir une vue d'ensemble macroscopique.</p>
                  <ul className="space-y-3 mt-6">
                    <li className="flex gap-3"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0"></span><span><strong className="text-slate-900 dark:text-white font-semibold">Statistiques globales :</strong> Nombre de projets actifs, budget total consolidé et ressources mobilisées.</span></li>
                    <li className="flex gap-3"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0"></span><span><strong className="text-slate-900 dark:text-white font-semibold">Activité récente :</strong> Un flux chronologique des dernières actions effectuées sur la plateforme.</span></li>
                    <li className="flex gap-3"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0"></span><span><strong className="text-slate-900 dark:text-white font-semibold">Accès rapide :</strong> Raccourcis vers vos projets épinglés ou récemment modifiés.</span></li>
                  </ul>
                </section>

                <hr className="border-slate-200 dark:border-[#333333]" />

                {/* SECTION: Gestion des projets */}
                <section id="projets" className="scroll-mt-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl shadow-sm">
                      <Folder className="w-6 h-6" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Gestion des projets</h2>
                  </div>
                  <p className="text-lg mb-6">C'est ici que vous définissez l'identité et les métadonnées de chaque chantier.</p>
                  
                  <div className="bg-slate-50 dark:bg-[#1a1a1a] p-6 rounded-2xl border border-slate-200 dark:border-[#333333] mb-6">
                    <h4 className="font-bold text-slate-900 dark:text-white mb-4">Informations requises lors de la création :</h4>
                    <div className="grid sm:grid-cols-2 gap-4 text-sm">
                      <div className="p-3 bg-white dark:bg-[#252525] rounded-xl border border-slate-100 dark:border-[#404040] shadow-sm">Nom du projet & Numéro de marché</div>
                      <div className="p-3 bg-white dark:bg-[#252525] rounded-xl border border-slate-100 dark:border-[#404040] shadow-sm">Intervenants (Maître d'ouvrage, Entreprise, etc.)</div>
                      <div className="p-3 bg-white dark:bg-[#252525] rounded-xl border border-slate-100 dark:border-[#404040] shadow-sm">Date d'Ordre de Service (OS) & Délai global</div>
                      <div className="p-3 bg-white dark:bg-[#252525] rounded-xl border border-slate-100 dark:border-[#404040] shadow-sm">Localisation et Coordonnées GPS</div>
                    </div>
                  </div>
                  
                  <Callout type="info" title="Information">
                    Les coordonnées GPS sont essentielles car elles permettent à l'application de récupérer automatiquement les données météorologiques pour vos rapports quotidiens.
                  </Callout>
                </section>

                <hr className="border-slate-200 dark:border-[#333333]" />

                {/* SECTION: BOQ */}
                <section id="boq" className="scroll-mt-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl shadow-sm">
                      <ClipboardList className="w-6 h-6" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Bordereau des Prix (BOQ)</h2>
                  </div>
                  <p className="text-lg mb-6">Le BOQ constitue la colonne vertébrale financière de votre projet. Il lie les quantités prévues au budget global.</p>
                  
                  <ul className="space-y-4">
                    <li className="flex gap-4 p-4 bg-white dark:bg-[#1a1a1a] rounded-2xl border border-slate-200 dark:border-[#333333] shadow-sm">
                      <div className="mt-1 w-8 h-8 bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center font-bold text-sm shrink-0">1</div>
                      <div>
                        <strong className="text-slate-900 dark:text-white block mb-1">Importation Excel</strong>
                        <span className="text-sm">Téléchargez le modèle standard, remplissez vos articles, et importez-le en un clic pour créer votre budget instantanément.</span>
                      </div>
                    </li>
                    <li className="flex gap-4 p-4 bg-white dark:bg-[#1a1a1a] rounded-2xl border border-slate-200 dark:border-[#333333] shadow-sm">
                      <div className="mt-1 w-8 h-8 bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center font-bold text-sm shrink-0">2</div>
                      <div>
                        <strong className="text-slate-900 dark:text-white block mb-1">Suivi automatique</strong>
                        <span className="text-sm">Les "Quantités exécutées" se mettent à jour toutes seules en fonction des rapports quotidiens validés. Le "Reste à faire" est calculé dynamiquement.</span>
                      </div>
                    </li>
                  </ul>

                  <Callout type="warning" title="Important">
                    Toute modification du Prix Unitaire ou de la Quantité Totale d'un article en cours de projet recalculera instantanément l'avancement financier global.
                  </Callout>
                </section>

                <hr className="border-slate-200 dark:border-[#333333]" />

                {/* SECTION: Planning */}
                <section id="planning" className="scroll-mt-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-xl shadow-sm">
                      <Calendar className="w-6 h-6" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Planning</h2>
                  </div>
                  <p className="text-lg mb-6">Le module Planning vous permet d'organiser chronologiquement les tâches et de visualiser le chemin critique via le diagramme de Gantt interactif.</p>
                  
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white mb-3">Fonctionnalités clés</h4>
                      <ul className="space-y-2 text-sm">
                        <li>• Création, édition et réordonnancement des tâches</li>
                        <li>• Gestion des priorités (Faible, Moyenne, Haute)</li>
                        <li>• Liens de dépendances (Fin-à-Début)</li>
                        <li>• Actions en masse (suppression, décalage de dates)</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white mb-3">Visuels et indicateurs</h4>
                      <ul className="space-y-2 text-sm">
                        <li>• Mise en surbrillance rouge pour les tâches en retard</li>
                        <li>• Barres de progression intégrées au Gantt</li>
                        <li>• Jalonnement automatique</li>
                      </ul>
                    </div>
                  </div>
                </section>

                <hr className="border-slate-200 dark:border-[#333333]" />

                {/* SECTION: Suivi Quotidien */}
                <section id="suivi-quotidien" className="scroll-mt-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-xl shadow-sm">
                      <FileText className="w-6 h-6" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Suivi Quotidien</h2>
                  </div>
                  
                  <p className="text-lg mb-6">C'est le module le plus important sur le terrain. Les données saisies ici alimentent automatiquement les statistiques, le BOQ et la galerie photo.</p>

                  <div className="space-y-3 bg-slate-50 dark:bg-[#1a1a1a] p-6 rounded-2xl border border-slate-200 dark:border-[#333333]">
                    <p><strong className="text-slate-900 dark:text-white">Météo :</strong> Cruciale pour justifier d'éventuels retards liés aux intempéries.</p>
                    <p><strong className="text-slate-900 dark:text-white">Effectifs & Matériel :</strong> Enregistrez les ressources humaines et mécaniques déployées chaque jour.</p>
                    <p><strong className="text-slate-900 dark:text-white">Quantités Exécutées :</strong> Associez votre travail aux articles du BOQ pour faire avancer le projet.</p>
                    <p><strong className="text-slate-900 dark:text-white">Photos :</strong> Joignez des preuves visuelles. Elles rejoindront la galerie globale automatiquement.</p>
                  </div>

                  <Callout type="success" title="Bonnes pratiques">
                    Prenez l'habitude de valider vos rapports quotidiens avant de quitter le chantier. Le formulaire est conçu pour sauvegarder vos brouillons automatiquement, même en cas de coupure réseau.
                  </Callout>
                </section>

                <hr className="border-slate-200 dark:border-[#333333]" />

                {/* SECTION: Analyses */}
                <section id="analyses" className="scroll-mt-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-cyan-50 dark:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 rounded-xl shadow-sm">
                      <BarChart className="w-6 h-6" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Analyses</h2>
                  </div>

                  <p className="text-lg mb-6">Le module d'analyses transforme la donnée brute en indicateurs de performance clairs pour la direction.</p>

                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="p-5 border-l-4 border-cyan-500 bg-white dark:bg-[#1a1a1a] shadow-sm rounded-r-xl">
                      <h4 className="font-bold text-slate-900 dark:text-white mb-2">Avancement Physique</h4>
                      <p className="text-sm">Pourcentage d'achèvement réel calculé par le ratio: (Quantités exécutées / Quantités totales).</p>
                    </div>
                    <div className="p-5 border-l-4 border-cyan-500 bg-white dark:bg-[#1a1a1a] shadow-sm rounded-r-xl">
                      <h4 className="font-bold text-slate-900 dark:text-white mb-2">Avancement Financier</h4>
                      <p className="text-sm">Pourcentage du budget consommé calculé par le ratio: (Valeur exécutée / Valeur totale du marché).</p>
                    </div>
                    <div className="p-5 border-l-4 border-cyan-500 bg-white dark:bg-[#1a1a1a] shadow-sm rounded-r-xl">
                      <h4 className="font-bold text-slate-900 dark:text-white mb-2">Santé du Projet</h4>
                      <p className="text-sm">Algorithme comparant l'avancement physique au temps écoulé depuis l'OS pour détecter les risques.</p>
                    </div>
                  </div>
                </section>

                <hr className="border-slate-200 dark:border-[#333333]" />

                {/* SECTION: Rapports */}
                <section id="rapports" className="scroll-mt-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-pink-50 dark:bg-pink-500/10 text-pink-600 dark:text-pink-400 rounded-xl shadow-sm">
                      <FileOutput className="w-6 h-6" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Rapports</h2>
                  </div>
                  <p className="text-lg mb-6">CivilTrack Pro fonctionne comme un moteur de génération de documents. Éditez des rapports professionnels en un clic.</p>
                  
                  <ul className="grid sm:grid-cols-3 gap-4">
                    <li className="bg-slate-50 dark:bg-[#1a1a1a] p-4 rounded-xl border border-slate-200 dark:border-[#333333] text-center">
                      <strong className="text-slate-900 dark:text-white block mb-1">PDF</strong>
                      <span className="text-sm text-slate-600 dark:text-dark-text-secondary">Pour les archives officielles et envois finaux. Inaltérable.</span>
                    </li>
                    <li className="bg-slate-50 dark:bg-[#1a1a1a] p-4 rounded-xl border border-slate-200 dark:border-[#333333] text-center">
                      <strong className="text-slate-900 dark:text-white block mb-1">Word</strong>
                      <span className="text-sm text-slate-600 dark:text-dark-text-secondary">Format modifiable, idéal avant une réunion de chantier.</span>
                    </li>
                    <li className="bg-slate-50 dark:bg-[#1a1a1a] p-4 rounded-xl border border-slate-200 dark:border-[#333333] text-center">
                      <strong className="text-slate-900 dark:text-white block mb-1">Excel</strong>
                      <span className="text-sm text-slate-600 dark:text-dark-text-secondary">Export de données tabulaires brutes pour analyses personnalisées.</span>
                    </li>
                  </ul>
                </section>

                <hr className="border-slate-200 dark:border-[#333333]" />

                {/* SECTION: Photos */}
                <section id="photos" className="scroll-mt-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-teal-50 dark:bg-teal-500/10 text-teal-600 dark:text-teal-400 rounded-xl shadow-sm">
                      <Camera className="w-6 h-6" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Photos</h2>
                  </div>
                  <p className="text-lg mb-6">La galerie centralise tous les médias du chantier. Les photos ajoutées dans les rapports quotidiens y sont automatiquement classées par date.</p>
                  <div className="flex flex-wrap gap-3">
                    <span className="px-4 py-2 bg-slate-100 dark:bg-[#252525] rounded-full text-sm font-medium">Recherche par mots-clés</span>
                    <span className="px-4 py-2 bg-slate-100 dark:bg-[#252525] rounded-full text-sm font-medium">Filtrage par date</span>
                    <span className="px-4 py-2 bg-slate-100 dark:bg-[#252525] rounded-full text-sm font-medium">Aperçu HD (Lightbox)</span>
                  </div>
                </section>

                <hr className="border-slate-200 dark:border-[#333333]" />

                {/* SECTION: Notifications */}
                <section id="notifications" className="scroll-mt-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-yellow-50 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 rounded-xl shadow-sm">
                      <Bell className="w-6 h-6" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Notifications</h2>
                  </div>
                  <p className="text-lg mb-6">Restez informé des événements critiques. Le système génère automatiquement des alertes dans les cas suivants :</p>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-emerald-500" /> Validation d'un nouveau rapport quotidien</li>
                    <li className="flex items-center gap-3"><AlertTriangle className="w-5 h-5 text-orange-500" /> Détection d'une tâche de planning en retard</li>
                    <li className="flex items-center gap-3"><AlertTriangle className="w-5 h-5 text-red-500" /> Dépassement du délai global du projet</li>
                  </ul>
                </section>

                <hr className="border-slate-200 dark:border-[#333333]" />
                
                {/* SECTION: Intervenants */}
                <section id="intervenants" className="scroll-mt-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-xl shadow-sm">
                      <Users className="w-6 h-6" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Intervenants</h2>
                  </div>
                  <p className="text-lg mb-4">Gérez le répertoire du projet (Maître d'ouvrage, Entreprises, Sous-traitants, Bureaux d'études). Centralisez les contacts, assignez des rôles et exportez l'annuaire complet en PDF.</p>
                </section>

                <hr className="border-slate-200 dark:border-[#333333]" />

                {/* SECTION: Documents */}
                <section id="documents" className="scroll-mt-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 rounded-xl shadow-sm">
                      <FolderOpen className="w-6 h-6" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Documents</h2>
                  </div>
                  <p className="text-lg mb-4">Une gestion documentaire classée (Contrats, Plans, Attachements). L'application trie automatiquement les documents joints aux rapports quotidiens.</p>
                </section>

                <hr className="border-slate-200 dark:border-[#333333]" />

                {/* SECTION: Paramètres */}
                <section id="parametres" className="scroll-mt-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl shadow-sm">
                      <Settings className="w-6 h-6" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Paramètres</h2>
                  </div>
                  <p className="text-lg mb-4">Personnalisez votre expérience : choix du thème (Clair/Sombre), changement de langue, et préférences de notifications.</p>
                </section>

                <hr className="border-slate-200 dark:border-[#333333]" />

                {/* SECTION: FAQ */}
                <section id="faq" className="scroll-mt-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl shadow-sm">
                      <HelpCircle className="w-6 h-6" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Questions fréquentes</h2>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="bg-slate-50 dark:bg-[#1a1a1a] border border-slate-200 dark:border-[#333333] p-6 rounded-2xl">
                      <h4 className="font-bold text-slate-900 dark:text-white mb-2 text-lg">Comment importer un bordereau de centaines d'articles ?</h4>
                      <p className="text-slate-600 dark:text-dark-text-secondary">Allez dans la section BOQ, cliquez sur "Importer Excel". Un modèle standard est disponible au téléchargement. Remplissez-le en respectant les colonnes et importez le fichier.</p>
                    </div>
                    <div className="bg-slate-50 dark:bg-[#1a1a1a] border border-slate-200 dark:border-[#333333] p-6 rounded-2xl">
                      <h4 className="font-bold text-slate-900 dark:text-white mb-2 text-lg">Pourquoi une tâche de planning devient-elle rouge ?</h4>
                      <p className="text-slate-600 dark:text-dark-text-secondary">Une tâche apparaît en rouge si la date du jour est supérieure à sa date de fin prévue, et que son avancement n'est pas à 100%. Le système la marque comme "En retard".</p>
                    </div>
                    <div className="bg-slate-50 dark:bg-[#1a1a1a] border border-slate-200 dark:border-[#333333] p-6 rounded-2xl">
                      <h4 className="font-bold text-slate-900 dark:text-white mb-2 text-lg">Puis-je modifier un rapport quotidien après coup ?</h4>
                      <p className="text-slate-600 dark:text-dark-text-secondary">Oui. Cependant, si vous modifiez des "Quantités exécutées", cela recalculera rétroactivement l'avancement global du projet.</p>
                    </div>
                  </div>
                </section>
              </div>
              
              {/* Footer */}
              <div className="mt-24 pt-12 border-t border-slate-200 dark:border-[#333333] text-center pb-12 flex flex-col items-center justify-center">
                <p className="text-xl font-bold text-slate-900 dark:text-white mb-4">Merci d'utiliser CivilTrack Pro.</p>
                <div className="flex flex-col items-center gap-3">
                  <span className="text-sm font-medium text-slate-500 uppercase tracking-widest">Développé par</span>
                  <img src="/assets/images/eagle306_logo.png" alt="Eagle30.6 Software" className="h-10 object-contain dark:opacity-90" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='40' viewBox='0 0 180 40'%3E%3Crect width='180' height='40' fill='transparent'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='14' fill='%2394a3b8'%3EEagle30.6 Software%3C/text%3E%3C/svg%3E"; }} />
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Back to Top */}
        {showBackToTop && (
          <button 
            onClick={scrollToTop}
            className="absolute bottom-8 right-8 p-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-xl transition-all hover:-translate-y-1 z-50 focus:outline-none focus:ring-4 focus:ring-blue-500/30"
            aria-label="Retour en haut"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}
