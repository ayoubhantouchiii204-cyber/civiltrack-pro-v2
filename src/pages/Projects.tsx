import { useSettings } from '../contexts/SettingsContext';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '../components/ui/card';
import { Progress } from '../components/ui/progress';
import { Plus, Search, MapPin, Calendar, DollarSign, Pencil, Trash2, CheckCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPickerModal } from '../components/MapPickerModal';
import { calculateRemainingDays } from '../utils/dateUtils';

const defaultProjects = [
  {
    id: 1,
    name: 'Extension du Métro de Dubaï - Phase 2',
    client: 'RTA Dubai',
    status: 'En cours',
    progress: 68.5,
    budget: '20,0 M $',
    location: 'Dubaï, EAU',
    endDate: 'Déc 2026',
    image: 'https://images.unsplash.com/photo-1541888081628-912b7f300c3b?w=800&auto=format&fit=crop&q=60'
  },
  {
    id: 2,
    name: 'Tour Résidentielle de la Marina',
    client: 'Emaar Properties',
    status: 'Planification',
    progress: 12.0,
    budget: '45,5 M $',
    location: 'Marina de Dubaï',
    endDate: 'Mar 2027',
    image: 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800&auto=format&fit=crop&q=60'
  },
  {
    id: 3,
    name: 'Échangeur Autoroutier d\'Abu Dhabi',
    client: 'Département des Transports',
    status: 'Presque terminé',
    progress: 92.4,
    budget: '15,2 M $',
    location: 'Abu Dhabi, EAU',
    endDate: 'Oct 2026',
    image: 'https://images.unsplash.com/photo-1545558014-8692077e9b5c?w=800&auto=format&fit=crop&q=60'
  }
];

const formatMonthYear = (dateString?: string, rawDate?: string) => {
  const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
  
  const formatDate = (d) => {
    if (isNaN(d.getTime())) return null;
    return `${months[d.getMonth()]} ${d.getFullYear()}`;
  };

  if (rawDate) {
    const d = new Date(rawDate);
    const formatted = formatDate(d);
    if (formatted) return formatted;
  }
  if (!dateString) return '...';
  const parts = dateString.split('/');
  if (parts.length === 3) {
    const d = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
    const formatted = formatDate(d);
    if (formatted) return formatted;
  }
  const d = new Date(dateString);
  const formatted = formatDate(d);
  if (formatted) return formatted;
  return dateString;
};

export function Projects() {
  const { t } = useSettings();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<any[]>(defaultProjects);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [showToast, setShowToast] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const loadProjects = () => {
      const savedProjects = localStorage.getItem('civiltrack_projects');
      if (savedProjects) {
        setProjects(JSON.parse(savedProjects));
      } else {
        try { localStorage.setItem('civiltrack_projects', JSON.stringify(defaultProjects)); } catch(e) { console.error('Save failed:', e); alert('Erreur lors de la sauvegarde. Veuillez vérifier la taille des données.'); return; }
        setProjects(defaultProjects);
      }
    };
    
    loadProjects();
    
    window.addEventListener('projectsUpdated', loadProjects);
    return () => window.removeEventListener('projectsUpdated', loadProjects);
  }, []);

  const filteredProjects = projects.filter(p => 
    ((p.name || p.title || "").toLowerCase().includes(searchTerm.toLowerCase())) || 
    ((p.client || "").toLowerCase().includes(searchTerm.toLowerCase())) ||
    (p.location && p.location.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleDelete = () => {
    if (deleteConfirmId !== null) {
      setIsDeleting(true);
      setTimeout(() => {
        const updatedProjects = projects.filter(p => p.id !== deleteConfirmId);
        setProjects(updatedProjects);
        try { localStorage.setItem('civiltrack_projects', JSON.stringify(updatedProjects)); } catch(e) { console.error('Save failed:', e); alert('Erreur lors de la sauvegarde. Veuillez vérifier la taille des données.'); return; }
        window.dispatchEvent(new Event('projectsUpdated'));
        setDeleteConfirmId(null);
        setIsDeleting(false);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      }, 500); // Simulate API call delay
    }
  };

  return (
    <div className="space-y-6 relative">
      {showToast && (
        <div className="fixed top-4 right-4 z-50 bg-white dark:bg-dark-surface border border-green-200 dark:border-green-800 shadow-lg rounded-lg p-4 flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 text-green-500" />
          <p className="text-sm font-medium text-slate-800 dark:text-dark-text-secondary">Le projet a été supprimé avec succès.</p>
        </div>
      )}

      {deleteConfirmId !== null && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="theme-dialog max-w-md w-full overflow-hidden animate-in zoom-in-95">
            <div className="p-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-dark-text-primary mb-2">Supprimer le projet</h3>
              <p className="text-slate-600 dark:text-dark-text-disabled text-sm">
                Êtes-vous sûr de vouloir supprimer ce projet ? Cette action est irréversible.
              </p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-dark-bg border-t border-slate-100 dark:border-dark-border flex items-center justify-end gap-3">
              <button 
                onClick={() => setDeleteConfirmId(null)}
                disabled={isDeleting}
                className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-dark-text-disabled hover:bg-slate-200 dark:bg-dark-border rounded-lg transition-colors disabled:opacity-50"
              >
                Annuler
              </button>
              <button 
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-4 py-2 text-sm font-medium bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isDeleting ? 'Suppression...' : 'Oui, supprimer'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight">{t('nav.projects')}</h1>
          <p className="text-slate-500 dark:text-dark-text-disabled">Gérez et suivez tous les projets de construction</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-dark-text-placeholder" />
            <input 
              type="text" 
              placeholder="Rechercher des projets..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 theme-input"
            />
          </div>
          <Link to="/app/projects/new" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap">
            <Plus className="w-4 h-4" />
            Ajouter un projet
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredProjects.map((project) => (
          <Card key={project.id} onClick={() => navigate(`/app/projects/${project.id}`)} className="overflow-hidden  cursor-pointer group relative">
            <div className="absolute top-4 left-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
              <button 
                onClick={(e) => { e.stopPropagation(); navigate(`/app/projects/edit/${project.id}`); }} 
                className="bg-white/90 dark:bg-dark-surface/90 hover:bg-white dark:bg-dark-card p-2 rounded-lg text-slate-700 dark:text-dark-text-secondary  flex items-center gap-1.5 transition-colors"
                title="Modifier"
              >
                <Pencil className="w-4 h-4" />
                <span className="text-xs font-semibold">Modifier</span>
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(project.id); }} 
                className="bg-white/90 dark:bg-dark-surface/90 hover:bg-red-50 dark:bg-red-900/30 p-2 rounded-lg text-red-600 dark:text-red-500  flex items-center gap-1.5 transition-colors"
                title="Supprimer"
              >
                <Trash2 className="w-4 h-4" />
                <span className="text-xs font-semibold">Supprimer</span>
              </button>
            </div>
            
            <div className="h-48 overflow-hidden relative bg-slate-100 dark:bg-dark-surface flex items-center justify-center">
              {project.image ? (
                <img 
                  src={project.image || undefined} 
                  alt={project.name} 
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-slate-400 dark:text-dark-text-placeholder font-medium">Image non disponible</span>
              )}
              {(() => {
                const { status } = calculateRemainingDays(project);
                let badgeColor = "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"; // default gray
                if (status === 'Projet actif') badgeColor = "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400";
                else if (status === 'Projet en arrêt') badgeColor = "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400";
                else if (status === 'Projet hors délai') badgeColor = "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400";
                
                return (
                  <div className={`absolute top-4 right-4 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold ${badgeColor}`}>
                    {status}
                  </div>
                );
              })()}
            </div>
            <CardContent className="p-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-dark-text-primary leading-tight mb-1">{project.name}</h3>
              <p className="text-sm text-slate-500 dark:text-dark-text-disabled mb-6">{project.client}</p>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-medium text-slate-700 dark:text-dark-text-secondary">Avancement</span>
                    <span className="font-bold text-blue-600 dark:text-blue-500">{project.progress}%</span>
                  </div>
                  <Progress value={project.progress} className="h-2" />
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-dark-border">
                  <div className="flex items-start gap-2 col-span-2 md:col-span-1">
                    <MapPin className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder mt-0.5" />
                    <div className="w-full">
                      <p className="text-xs text-slate-500 dark:text-dark-text-disabled">Localisation</p>
                      {project.coordinates ? (
                        <a 
                          href={`https://www.google.com/maps?q=${project.coordinates.replace(' ', '')}`}
                          target="_blank" 
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-sm font-medium text-blue-600 dark:text-blue-500 hover:underline cursor-pointer"
                        >
                          {project.coordinates}
                        </a>
                      ) : (
                        <p className="text-sm font-medium text-slate-900 dark:text-dark-text-primary">N/A</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-start gap-2 col-span-2 md:col-span-1">
                    <DollarSign className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-500 dark:text-dark-text-disabled">Budget</p>
                      <p className="text-sm font-medium text-slate-900 dark:text-dark-text-primary">{project.budget || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 col-span-2">
                    <Calendar className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-500 dark:text-dark-text-disabled">Dates du projet</p>
                      <div className="text-sm font-medium text-slate-900 dark:text-dark-text-primary mt-1 space-y-1">
                        <p><span className="text-slate-500 font-normal">OS:</span> {project.serviceOrderDate ? new Date(project.serviceOrderDate).toLocaleDateString('fr-FR') : (project.rawStartDate ? new Date(project.rawStartDate).toLocaleDateString('fr-FR') : 'N/A')}</p>
                        {(() => {
                           const { adjustedEndDate } = calculateRemainingDays(project);
                           return adjustedEndDate ? <p><span className="text-slate-500 font-normal">Fin prévue:</span> {adjustedEndDate.toLocaleDateString('fr-FR')}</p> : null;
                        })()}
                      </div>
                      {(() => {
                        const { remainingDays: rd, status } = calculateRemainingDays(project);
                        if (status === 'Projet non démarré') {
                          return <p className="text-[11px] text-slate-600 dark:text-slate-400 font-bold mt-2 bg-slate-100 dark:bg-slate-800 inline-block px-1.5 py-0.5 rounded-sm">Projet non démarré</p>;
                        }
                        if (status === 'Projet hors délai') {
                          return <p className="text-[11px] text-red-600 dark:text-red-400 font-bold mt-2 bg-red-50 dark:bg-red-900/30 inline-block px-1.5 py-0.5 rounded-sm">Projet hors délai</p>;
                        }
                        return (
                          <p className="text-[11px] text-blue-600 dark:text-blue-400 font-bold mt-2 bg-blue-50 dark:bg-blue-900/30 inline-block px-1.5 py-0.5 rounded-sm">{rd} {rd === 1 ? 'jour restant' : 'jours restants'}</p>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        
        {filteredProjects.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500 dark:text-dark-text-disabled">
            Aucun projet trouvé.
          </div>
        )}
      </div>
    </div>
  );
}
