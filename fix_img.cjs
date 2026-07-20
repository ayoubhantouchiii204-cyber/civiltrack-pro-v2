const fs = require('fs');

function fixFile(filePath) {
    if (!fs.existsSync(filePath)) return;
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Dashboard.tsx
    content = content.replace(/<img src=\{photo\.url\}/g, '<img src={photo.url || undefined}');
    
    // Photos.tsx
    content = content.replace(/src=\{photo\.data \|\| photo\.url\}/g, 'src={photo.data || photo.url || undefined}');
    content = content.replace(/src=\{flatPhotosList\[selectedPhotoIndex\]\.data \|\| flatPhotosList\[selectedPhotoIndex\]\.url\}/g, 'src={flatPhotosList[selectedPhotoIndex].data || flatPhotosList[selectedPhotoIndex].url || undefined}');
    
    // Projects.tsx
    content = content.replace(/src=\{project\.image\}/g, 'src={project.image || undefined}');

    // ProjectDetails.tsx
    content = content.replace(/<img src=\{s\.logo\}/g, '<img src={s.logo || undefined}');
    content = content.replace(/<img src=\{stakeholderForm\.logo\}/g, '<img src={stakeholderForm.logo || undefined}');
    
    // NewProject.tsx
    content = content.replace(/<img src=\{projectImage\}/g, '<img src={projectImage || undefined}');
    
    // DailyProgress.tsx
    content = content.replace(/<img src=\{p\.data\}/g, '<img src={p.data || undefined}');

    // Files.tsx
    content = content.replace(/<img src=\{selectedFile\.dataUrl\}/g, '<img src={selectedFile.dataUrl || undefined}');
    
    fs.writeFileSync(filePath, content);
}

const files = [
    'src/pages/Dashboard.tsx',
    'src/pages/Photos.tsx',
    'src/pages/Projects.tsx',
    'src/pages/ProjectDetails.tsx',
    'src/pages/NewProject.tsx',
    'src/pages/DailyProgress.tsx',
    'src/pages/Files.tsx'
];

files.forEach(fixFile);
