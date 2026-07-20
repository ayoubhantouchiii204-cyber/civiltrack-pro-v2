import fs from 'fs';

let content = fs.readFileSync('src/components/reports/ReportGeneratorView.tsx', 'utf8');

const oldWordCode = `
  const exportWord = () => {
    const element = document.getElementById('report-document');
    if (!element) return;
    const content = element.innerHTML;
    
    const preHtml = \`
      <html xmlns:o='urn:schemas-microsoft-com:office:office' 
            xmlns:w='urn:schemas-microsoft-com:office:word' 
            xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>Export Word</title>
        <style>
          body { font-family: 'Inter', sans-serif; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; font-weight: bold; }
          h1, h2, h3 { font-family: 'Inter', sans-serif; }
        </style>
      </head>
      <body>
    \`;
    const postHtml = "</body></html>";
    const html = preHtml + content + postHtml;

    const blob = new Blob(['\\ufeff', html], {
      type: 'application/msword'
    });
    
    const url = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(html);
    const fileDownload = document.createElement("a");
    document.body.appendChild(fileDownload);
    fileDownload.href = url;
    fileDownload.download = \`Rapport_\${project.name.replace(/[^a-zA-Z0-9]/g, '_')}.doc\`;
    fileDownload.click();
    document.body.removeChild(fileDownload);
  };
`;

content = content.replace(/const exportWord = \(\) => \{[\s\S]*?removeChild\(fileDownload\);\n  \};\n/m, oldWordCode.trim() + '\n');
fs.writeFileSync('src/components/reports/ReportGeneratorView.tsx', content);
console.log("Reverted Word!");
