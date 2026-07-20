import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Photo {
  id: string;
  projectId: number | string;
  projectName: string;
  reportId: string;
  date: string;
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
        if (proj.reports && Array.isArray(proj.reports)) {
          proj.reports.forEach((rep: any) => {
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
                  });
                } else {
                  allPhotos.push({
                    ...p,
                    data: p.data || p.url,
                    url: p.url || p.data,
                    projectId: proj.id,
                    projectName: proj.name,
                    reportId: rep.reportNumber || rep.id,
                    date: rep.date,
                  });
                }
              });
            }
          });
        }
      });
      // Sort photos by date descending, then by id descending
      allPhotos.sort((a, b) => {
        const timeDiff = new Date(b.date).getTime() - new Date(a.date).getTime();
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
