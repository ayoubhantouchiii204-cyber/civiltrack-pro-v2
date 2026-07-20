const fs = require('fs');

let content = fs.readFileSync('src/pages/Dashboard.tsx', 'utf8');

content = content.replace(
  /const sourceHTML = header \+ dashboard\.innerHTML \+ footer;/g,
  `const clone = dashboard.cloneNode(true) as HTMLElement;
      const hiddenElements = clone.querySelectorAll('.print\\\\:hidden');
      hiddenElements.forEach(el => el.remove());
      const sourceHTML = header + clone.innerHTML + footer;`
);

fs.writeFileSync('src/pages/Dashboard.tsx', content);
