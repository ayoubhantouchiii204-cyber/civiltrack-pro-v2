import fs from 'fs';

let content = fs.readFileSync('src/components/reports/ReportGeneratorView.tsx', 'utf8');

// replace "import React, { useRef } from 'react';"
// with "import React, { useRef } from 'react';\nimport { useReactToPrint } from 'react-to-print';"
content = content.replace("import React, { useRef } from 'react';", "import React, { useRef } from 'react';\nimport { useReactToPrint } from 'react-to-print';");

// find "export function ReportGeneratorView" and add ref
const refCode = `
  const contentRef = useRef<HTMLDivElement>(null);
  const reactToPrintFn = useReactToPrint({ contentRef });
  
  const handlePrint = () => {
    if (!data) {
      alert("Please generate a report before printing.");
      return;
    }
    reactToPrintFn();
  };
`;
content = content.replace(/const planningTasks = project\.planningTasks \|\| \[\];\n/, 'const planningTasks = project.planningTasks || [];\n' + refCode);

// replace <button onClick={() => window.print()} ...>
content = content.replace(/<button onClick=\{\(\) => window\.print\(\)\} className="px-4 py-2 bg-slate-800 text-white rounded-lg flex items-center gap-2 hover:bg-slate-900 font-medium transition-colors shadow-sm">/, 
  '<button onClick={handlePrint} className="px-4 py-2 bg-slate-800 text-white rounded-lg flex items-center gap-2 hover:bg-slate-900 font-medium transition-colors shadow-sm">');

// add ref to the print container
// id="report-document" className="bg-white shadow-xl...
content = content.replace(/id="report-document" className="bg-white shadow-xl/, 
  'ref={contentRef} id="report-document" className="bg-white shadow-xl');

fs.writeFileSync('src/components/reports/ReportGeneratorView.tsx', content);
console.log("Patched print!");
