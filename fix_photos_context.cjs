const fs = require('fs');
let code = fs.readFileSync('src/contexts/PhotosContext.tsx', 'utf-8');

code = code.replace(
  `              rep.photos.forEach((p: any) => {
                allPhotos.push({
                  ...p,
                  projectId: proj.id,
                  projectName: proj.name,
                  reportId: rep.reportNumber || rep.id,
                  date: rep.date,
                });
              });`,
  `              rep.photos.forEach((p: any) => {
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
              });`
);
fs.writeFileSync('src/contexts/PhotosContext.tsx', code);
