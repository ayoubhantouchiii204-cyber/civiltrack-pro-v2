import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { handleIsolatedPrint } from '../../utils/printUtils';
import { Printer, Camera, Download, Maximize2, X } from 'lucide-react';

export function PhotoGallery({ data }: { data: any }) {
  const [selectedPhoto, setSelectedPhoto] = useState<any>(null);

  const reports = data?.allHistoricalReports || [];
  
  // Sort reports newest to oldest by date
  const sortedReports = [...reports].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  // Get 3 most recent reports
  const latest3Reports = sortedReports.slice(0, 3);
  
  // Gather photos from these 3 reports
  let latestPhotos: any[] = [];
  latest3Reports.forEach(report => {
    if (report.photos && Array.isArray(report.photos)) {
      report.photos.forEach((photo: any) => {
        latestPhotos.push({
          ...photo,
          reportDate: report.date,
          reportNumber: report.reportNumber || 'N/A',
          uploadDate: report.createdAt || report.date
        });
      });
    }
  });

  // Sort photos newest to oldest (by report date, then upload date if needed)
  latestPhotos.sort((a, b) => new Date(b.reportDate).getTime() - new Date(a.reportDate).getTime());

  // Check if project has any photos at all
  let hasAnyPhotos = false;
  reports.forEach(r => {
    if (r.photos && r.photos.length > 0) hasAnyPhotos = true;
  });

  const downloadImage = (photo: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = photo.data || photo.url;
    link.download = photo.name || 'photo.jpg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <Card className=" border-[1.5px] border-slate-200 dark:border-dark-border">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base font-semibold text-slate-800 dark:text-dark-text-secondary flex items-center gap-2">
            <Camera className="w-5 h-5 text-slate-500 dark:text-dark-text-disabled" />
            Galerie de Photos Récente
          </CardTitle>
          <button onClick={(e) => handleIsolatedPrint(e, 'section-photos')} className="print:hidden text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary p-1 transition-colors"><Printer className="w-4 h-4"/></button>
        </CardHeader>
        <CardContent className="p-4">
          {reports.length === 0 || !hasAnyPhotos ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-500 dark:text-dark-text-disabled">
              <Camera className="w-12 h-12 mb-3 text-slate-300 dark:text-dark-text-disabled" />
              <p className="text-sm font-medium">No photos available for the selected project.</p>
            </div>
          ) : latestPhotos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-500 dark:text-dark-text-disabled">
              <Camera className="w-12 h-12 mb-3 text-slate-300 dark:text-dark-text-disabled" />
              <p className="text-sm font-medium">No photos have been uploaded in the latest Daily Site Reports.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 print:grid-cols-3 gap-4">
              {latestPhotos.map((photo: any, i: number) => (
                <div key={i} className="flex flex-col bg-white dark:bg-dark-card rounded-lg overflow-hidden border-[1.5px] border-slate-200 dark:border-dark-border  group break-inside-avoid print:shadow-none print:border-slate-300 dark:border-dark-border">
                  <div 
                    className="aspect-video relative bg-slate-100 dark:bg-dark-surface overflow-hidden cursor-pointer"
                    onClick={() => setSelectedPhoto(photo)}
                  >
                    <img 
                      src={photo.data || photo.url || undefined} 
                      style={{ WebkitPrintColorAdjust: "exact" }} 
                      alt={photo.name || photo.caption || 'Chantier'} 
                      loading="lazy"
                      className="w-full h-full object-cover" 
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <button 
                        onClick={(e) => { e.stopPropagation(); setSelectedPhoto(photo); }}
                        className="p-2 bg-white/20 hover:bg-white/40 rounded-full text-white backdrop-blur-sm transition-colors"
                        title="View Full Size"
                      >
                        <Maximize2 className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={(e) => downloadImage(photo, e)}
                        className="p-2 bg-white/20 hover:bg-white/40 rounded-full text-white backdrop-blur-sm transition-colors"
                        title="Download Photo"
                      >
                        <Download className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-medium text-slate-900 dark:text-dark-text-primary truncate mb-2" title={photo.name || photo.caption || 'Sans légende'}>
                      {photo.name || photo.caption || 'Sans légende'}
                    </p>
                    <div className="flex flex-col gap-1 text-[11px] text-slate-500 dark:text-dark-text-disabled font-medium">
                      <div className="flex justify-between">
                        <span>Rapport: {photo.reportNumber}</span>
                        <span>Date: {new Date(photo.reportDate).toLocaleDateString('fr-FR')}</span>
                      </div>
                      <div className="flex justify-between text-slate-400 dark:text-dark-text-placeholder">
                        <span>Uploadé le: {new Date(photo.uploadDate).toLocaleDateString('fr-FR')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Full Size Image Modal */}
      {selectedPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={() => setSelectedPhoto(null)}>
          <button 
            className="absolute top-4 right-4 p-2 text-white/70 hover:text-white bg-black/50 hover:bg-black/80 rounded-full transition-colors"
            onClick={(e) => { e.stopPropagation(); setSelectedPhoto(null); }}
          >
            <X className="w-6 h-6" />
          </button>
          
          <div className="relative max-w-5xl w-full max-h-[90vh] flex flex-col items-center" onClick={e => e.stopPropagation()}>
            <img 
              src={selectedPhoto.data || selectedPhoto.url || undefined} 
              alt={selectedPhoto.name || selectedPhoto.caption || 'Chantier'} 
              className="max-w-full max-h-[80vh] object-contain rounded-sm"
            />
            
            <div className="mt-4 w-full flex items-center justify-between bg-black/60 backdrop-blur-md text-white p-4 rounded-lg">
              <div>
                <h3 className="font-medium text-lg">{selectedPhoto.name || selectedPhoto.caption || 'Photo du chantier'}</h3>
                <p className="text-sm text-slate-300 dark:text-dark-text-disabled mt-1">
                  Rapport N° {selectedPhoto.reportNumber} • Date du rapport: {new Date(selectedPhoto.reportDate).toLocaleDateString('fr-FR')}
                </p>
              </div>
              <button 
                onClick={(e) => downloadImage(selectedPhoto, e)}
                className="flex items-center gap-2 bg-white dark:bg-dark-surface text-slate-900 dark:text-dark-text-primary px-4 py-2 rounded-lg font-medium hover:bg-slate-200 dark:bg-dark-border transition-colors"
              >
                <Download className="w-4 h-4" />
                Télécharger
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
