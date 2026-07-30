import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Photo {
  id: string;
  projectId: number | string;
  projectName: string;
  reportId: string;
  date: string;
  uploadDate?: string;
  url?: string;
  data?: string;
  name?: string;
  caption?: string;
  description?: string;
  uploadedBy?: string;
  location?: string;
  size?: number;
  type?: string;
}

interface PhotosContextType {
  photos: Photo[];
  refreshPhotos: () => void;
}

export const PhotosContext = createContext<PhotosContextType>({
  photos: [],
  refreshPhotos: () => {}
});

export const PhotosProvider = ({ children }: { children: ReactNode }) => {
  const [photos, setPhotos] = useState<Photo[]>([]);

  const refreshPhotos = () => {
    const raw = localStorage.getItem('civiltrack_projects');
    if (!raw) {
      setPhotos([]);
      return;
    }
    try {
      const projects = JSON.parse(raw);
      const allPhotos: Photo[] = [];
      projects.forEach((proj: any) => {
        const reportsList = proj.dailyReports || proj.reports;
        if (reportsList && Array.isArray(reportsList)) {
          reportsList.forEach((rep: any) => {
            if (rep.photos && Array.isArray(rep.photos)) {
              rep.photos.forEach((p: any) => {
                if (typeof p === 'string') {
                  allPhotos.push({
                    id: Math.random().toString(),
                    url: p,
                    data: p,
                    projectId: proj.id,
                    projectName: proj.name,
                    reportId: rep.reportNumber || rep.id,
                    date: rep.date,
                    uploadDate: rep.createdAt || rep.date,
                  });
                } else {
                  
                  let uploadDate = rep.createdAt || rep.date;
                  if (p.id) {
                    const ts = parseInt(String(p.id).replace(/[^0-9]/g, '').substring(0, 13), 10);
                    if (!isNaN(ts) && ts > 1000000000000) {
                      uploadDate = new Date(ts).toISOString();
                    }
                  }
                  allPhotos.push({
                    ...p,
                    data: p.data || p.url,
                    url: p.url || p.data,
                    projectId: proj.id,
                    projectName: proj.name,
                    reportId: rep.reportNumber || rep.id,
                    date: rep.date,
                    uploadDate,
                  });
                }
              });
            }
          });
        }
      });
      // Sort photos by date descending, then by id descending
      allPhotos.sort((a, b) => {
        const aUpload = a.uploadDate ? new Date(a.uploadDate).getTime() : new Date(a.date).getTime();
        const bUpload = b.uploadDate ? new Date(b.uploadDate).getTime() : new Date(b.date).getTime();
        const timeDiff = bUpload - aUpload;
        if (timeDiff !== 0) return timeDiff;
        return (b.id || '').localeCompare(a.id || '');
      });
      
      setPhotos(allPhotos);
    } catch (err) {
      console.error('Error parsing projects for photos', err);
    }
  };

  useEffect(() => {
    refreshPhotos();
    const handleUpdate = () => refreshPhotos();
    window.addEventListener('projectsUpdated', handleUpdate);
    return () => window.removeEventListener('projectsUpdated', handleUpdate);
  }, []);

  return (
    <PhotosContext.Provider value={{ photos, refreshPhotos }}>
      {children}
    </PhotosContext.Provider>
  );
};

export const usePhotos = () => useContext(PhotosContext);
