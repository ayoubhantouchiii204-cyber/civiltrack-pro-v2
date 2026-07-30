import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Global patch to handle localStorage 5MB quota limit gracefully across all pages
const originalSetItem = localStorage.setItem;
localStorage.setItem = function(key, value) {
  try {
    originalSetItem.apply(this, arguments as any);
  } catch (e: any) {
    if (e.name === 'QuotaExceededError' || e.message.includes('quota')) {
      if (key === 'civiltrack_projects') {
         try {
           let data = JSON.parse(value);
           // Strip out large files and images to free up space
           data = data.map((p: any) => {
             if (p.image && p.image.length > 50000) p.image = null;
             if (p.documents) {
               p.documents = p.documents.map((d: any) => ({ ...d, data: null }));
             }
             if (p.contractFile) delete p.contractFile.content;
             if (p.stakeholders) { p.stakeholders = p.stakeholders.map((s: any) => ({ ...s, logo: (s.logo && typeof s.logo === "string" && s.logo.length > 50000) ? null : s.logo })); }
             if (p.boqFile) delete p.boqFile.content;
             if (p.dailyReports) {
               p.dailyReports = p.dailyReports.map((r: any) => {
                 if (r.photos) r.photos = r.photos.map((ph: any) => ({ ...ph, data: null }));
                 if (r.documents) r.documents = r.documents.map((d: any) => ({ ...d, data: null }));
                 return r;
               });
             }
             return p;
           });
           originalSetItem.call(this, key, JSON.stringify(data));
           alert("Attention : Espace de stockage (5 Mo) plein. Les fichiers volumineux ont été supprimés pour sauvegarder vos modifications. Pour une utilisation optimale, évitez les fichiers trop lourds.");
           return; // Success after recovery
         } catch (innerError) {
           console.error("Failed to recover from QuotaExceededError:", innerError);
         }
      }
      throw e;
    } else {
      throw e;
    }
  }
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
