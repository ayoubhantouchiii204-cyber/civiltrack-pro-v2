const fs = require('fs');
let content = fs.readFileSync('src/components/reports/ReportGeneratorView.tsx', 'utf8');

content = content.replace(/<img src=\{project\.clientLogo\}/g, '<img src={project.clientLogo || undefined}');
content = content.replace(/<img src=\{photo\.url\}/g, '<img src={photo.url || undefined}');

fs.writeFileSync('src/components/reports/ReportGeneratorView.tsx', content);

let content2 = fs.readFileSync('src/components/analytics/AnalyticsPhotos.tsx', 'utf8');

content2 = content2.replace(/src=\{photo\.data \|\| photo\.url\}/g, 'src={photo.data || photo.url || undefined}');
content2 = content2.replace(/src=\{selectedPhoto\.data \|\| selectedPhoto\.url\}/g, 'src={selectedPhoto.data || selectedPhoto.url || undefined}');

fs.writeFileSync('src/components/analytics/AnalyticsPhotos.tsx', content2);

