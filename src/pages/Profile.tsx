import React, { useState, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Camera, Save, Building2, Briefcase, Globe, Phone, Mail, User } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { cn } from '../lib/utils';

export function Profile() {
  const { user, updateProfile } = useAuth();
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    company: user?.company || '',
    jobTitle: user?.jobTitle || '',
    country: user?.country || '',
    photoURL: user?.photoURL || ''
  });
  
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!user) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photoURL: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);
    
    try {
      await updateProfile(formData);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error("Failed to update profile", error);
    } finally {
      setIsSaving(false);
    }
  };

  const getInitials = (name?: string) => name ? name.substring(0, 2).toUpperCase() : "AD";

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary">Mon Profil</h1>
        <p className="text-sm text-slate-500 dark:text-dark-text-disabled mt-1">Gérez vos informations personnelles et vos paramètres de compte.</p>
      </div>

      <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-slate-200 dark:border-dark-border overflow-hidden">
        <div className="p-8 border-b border-slate-100 dark:border-dark-border bg-slate-50/50 dark:bg-slate-900/50 flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="relative group">
            <Avatar className="h-24 w-24 border-4 border-white dark:border-dark-surface shadow-md">
              <AvatarImage src={formData.photoURL || "https://i.pravatar.cc/150?u=a042581f4e29026024d"} alt={formData.name} className="object-cover" />
              <AvatarFallback className="bg-blue-600 text-white font-bold text-2xl">{getInitials(formData.name)}</AvatarFallback>
            </Avatar>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 p-2 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors"
            >
              <Camera className="w-4 h-4" />
            </button>
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handlePhotoUpload}
              accept="image/*"
              className="hidden"
            />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary">{formData.name || 'Votre Nom'}</h2>
            <p className="text-slate-500 dark:text-dark-text-secondary">{formData.jobTitle || 'Votre Poste'} {formData.company && `chez ${formData.company}`}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary flex items-center gap-2">
                <User className="w-4 h-4 text-slate-400" />
                Nom complet
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 bg-white dark:bg-dark-bg border border-slate-300 dark:border-dark-border-input rounded-lg text-sm text-slate-900 dark:text-dark-text-primary placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="Jean Dupont"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400" />
                Adresse email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-dark-border rounded-lg text-sm text-slate-500 dark:text-dark-text-disabled cursor-not-allowed"
              />
              <p className="text-xs text-slate-400">L'adresse email ne peut pas être modifiée.</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-400" />
                Téléphone
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-white dark:bg-dark-bg border border-slate-300 dark:border-dark-border-input rounded-lg text-sm text-slate-900 dark:text-dark-text-primary placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="+33 6 12 34 56 78"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary flex items-center gap-2">
                <Building2 className="w-4 h-4 text-slate-400" />
                Entreprise
              </label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-white dark:bg-dark-bg border border-slate-300 dark:border-dark-border-input rounded-lg text-sm text-slate-900 dark:text-dark-text-primary placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="Nom de l'entreprise"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-slate-400" />
                Poste / Titre
              </label>
              <input
                type="text"
                name="jobTitle"
                value={formData.jobTitle}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-white dark:bg-dark-bg border border-slate-300 dark:border-dark-border-input rounded-lg text-sm text-slate-900 dark:text-dark-text-primary placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="Ex: Ingénieur Travaux"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary flex items-center gap-2">
                <Globe className="w-4 h-4 text-slate-400" />
                Pays
              </label>
              <input
                type="text"
                name="country"
                value={formData.country}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-white dark:bg-dark-bg border border-slate-300 dark:border-dark-border-input rounded-lg text-sm text-slate-900 dark:text-dark-text-primary placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="France"
              />
            </div>
            
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-dark-border flex items-center justify-end gap-4">
            {saveSuccess && (
              <span className="text-sm font-medium text-emerald-600 dark:text-emerald-500 animate-in fade-in">
                Profil mis à jour avec succès
              </span>
            )}
            <button
              type="submit"
              disabled={isSaving}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium text-white transition-all shadow-sm hover:shadow",
                isSaving ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
              )}
            >
              {isSaving ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Save className="w-4 h-4" />
              )}
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
