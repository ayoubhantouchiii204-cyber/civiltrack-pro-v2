const fs = require('fs');

let content = fs.readFileSync('src/pages/Dashboard.tsx', 'utf8');

content = content.replace(
  /<h2 className="text-3xl font-black text-center mt-4 text-slate-900 uppercase">Tableau de Bord<\/h2>\s*<\/div>/g,
  `<h2 className="text-3xl font-black text-center mt-4 text-slate-900 uppercase">Tableau de Bord</h2>
        {project && (
           <div className="mt-6 flex justify-between text-sm text-slate-900">
              <p><strong>Projet :</strong> {project.name || project.title}</p>
              <p><strong>Contrat N° :</strong> {project.contractNumber || 'Non défini'}</p>
           </div>
        )}
      </div>`
);

fs.writeFileSync('src/pages/Dashboard.tsx', content);
