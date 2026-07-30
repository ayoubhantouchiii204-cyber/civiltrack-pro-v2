import re
with open('src/pages/Dashboard.tsx', 'r') as f:
    content = f.read()

# 1. Update `recentPhotos` definition
old_recentPhotos = "  let recentPhotos: any[] = globalPhotos.filter(p => String(p.projectId) === String(selectedProjectId)).slice(0, 6);"
new_recentPhotos = "  let recentPhotos: any[] = globalPhotos.filter(p => String(p.projectId) === String(selectedProjectId));"
content = content.replace(old_recentPhotos, new_recentPhotos)

# 2. Update `topPhotos` slice
old_topPhotos = "  const topPhotos = recentPhotos.slice(0, 6);"
new_topPhotos = "  const topPhotos = recentPhotos.slice(0, 2);"
content = content.replace(old_topPhotos, new_topPhotos)

# 3. Update the UI for Recent Photos
old_ui = """              {/* Recent Photos */}
              <div className="theme-card p-6 flex-1">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-slate-900 dark:text-dark-text-primary">Photos Récentes</h3>
                  <Link to="/app/photos" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">Voir tout</Link>
                </div>
                {topPhotos.length > 0 ? (
                  <div className="grid grid-cols-2 gap-4">
                    {topPhotos.map((photo, i) => (
                      <div key={i} className="relative aspect-video rounded-xl overflow-hidden group cursor-pointer border border-slate-100 dark:border-dark-border" onClick={() => setPreviewPhoto(photo)}>
                        <img src={photo.url || photo.data || undefined} alt={photo.caption || photo.name || photo.desc} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-100 flex flex-col justify-end p-3">
                          <p className="text-[10px] text-blue-300 font-bold mb-0.5">{photo.projectName} • {new Date(photo.date).toLocaleDateString('fr-FR')}</p>
                          <p className="text-[11px] font-medium text-white line-clamp-2 leading-tight">{photo.caption || photo.name || photo.desc || 'Photo de chantier'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="h-24 flex items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-dark-border">
                    <p className="text-sm font-medium text-slate-500 dark:text-dark-text-disabled">Aucune photo pour ce projet.</p>
                  </div>
                )}
              </div>"""

new_ui = """              {/* Recent Photos */}
              <div className="theme-card p-6 flex-1">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-slate-900 dark:text-dark-text-primary">{t('dashboard.recent_photos', 'Photos Récentes')}</h3>
                  <Link to="/app/photos" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">{t('dashboard.see_all', 'Voir tout')}</Link>
                </div>
                {topPhotos.length > 0 ? (
                  <div className={`grid gap-4 ${topPhotos.length === 1 ? 'grid-cols-1 max-w-sm mx-auto' : 'grid-cols-2'}`}>
                    {topPhotos.map((photo, i) => (
                      <div 
                        key={i} 
                        className="relative aspect-video rounded-xl overflow-hidden group cursor-pointer border border-slate-100 dark:border-dark-border shadow-sm hover:shadow-md hover:scale-[1.02] transition-all duration-300" 
                        onClick={() => navigate(`/app/photos?projectId=${project.id}&photoId=${photo.id}`)}
                      >
                        <img src={photo.url || photo.data || undefined} alt={photo.caption || photo.name || photo.desc} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-100 flex flex-col justify-end p-3">
                          <p className="text-[10px] text-blue-300 font-bold mb-0.5">{photo.projectName} • {new Date(photo.date).toLocaleDateString('fr-FR')}</p>
                          <p className="text-[11px] font-medium text-white line-clamp-2 leading-tight">{photo.caption || photo.name || photo.desc || 'Photo de chantier'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 rounded-xl border border-dashed border-slate-200 dark:border-dark-border text-center">
                    <span className="text-3xl mb-2">📷</span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-dark-text-primary mb-1">{t('dashboard.no_recent_photos_title', 'Aucune photo récente')}</h4>
                    <p className="text-xs text-slate-500 dark:text-dark-text-disabled max-w-[200px]">{t('dashboard.no_recent_photos_desc', 'Les photos ajoutées dans les rapports journaliers apparaîtront ici.')}</p>
                  </div>
                )}
              </div>"""

content = content.replace(old_ui, new_ui)

with open('src/pages/Dashboard.tsx', 'w') as f:
    f.write(content)
