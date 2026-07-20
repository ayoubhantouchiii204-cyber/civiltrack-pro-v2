import fs from 'fs';

let content = fs.readFileSync('src/components/reports/ReportGeneratorView.tsx', 'utf8');

const newHandlePrint = `
  const handlePrint = () => {
    if (!project || !project.id) {
      alert("Please select a project.");
      return;
    }
    if (!data || Object.keys(data).length === 0) {
      alert("Please generate a report before printing.");
      return;
    }
    reactToPrintFn();
  };
`;

content = content.replace(/const handlePrint = \(\) => \{[\s\S]*?reactToPrintFn\(\);\n\s*\};\n/m, newHandlePrint.trim() + '\n');

fs.writeFileSync('src/components/reports/ReportGeneratorView.tsx', content);
console.log("Patched validations!");
