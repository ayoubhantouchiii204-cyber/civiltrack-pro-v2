const fs = require('fs');

let content = fs.readFileSync('src/index.css', 'utf-8');

// replace the button rules
const newButtons = `
  /* Buttons */
  button, 
  [role="button"],
  a[class*="bg-blue-"], 
  a[class*="bg-indigo-"] {
    transition: all 0.25s ease;
  }

  /* Hover states */
  button:hover, 
  [role="button"]:hover,
  a[class*="bg-blue-"]:hover,
  a[class*="bg-indigo-"]:hover {
    transform: translateY(-1px);
    filter: brightness(1.05);
  }

  /* Special hover for typical action buttons using attribute selectors to avoid Tailwind compiler warnings */
  button[class*="bg-blue-"]:hover, 
  button[class*="bg-indigo-"]:hover, 
  button[class*="bg-green-"]:hover {
    box-shadow: 0 0 12px rgba(59,130,246,0.3), 0 4px 12px rgba(59,130,246,0.2);
  }

  button:not([class*="bg-blue-"]):not([class*="bg-indigo-"]):not([class*="bg-green-"]):not([class*="bg-transparent"]):hover {
    box-shadow: 0 4px 12px rgba(0,0,0,0.08);
  }
  
  html.dark button:not([class*="bg-blue-"]):not([class*="bg-indigo-"]):not([class*="bg-green-"]):not([class*="bg-transparent"]):hover {
    box-shadow: 0 4px 12px rgba(0,0,0,0.25);
  }

  /* Pressed state for all interactive buttons */
  button:active, 
  [role="button"]:active,
  a[class*="bg-blue-"]:active,
  a[class*="bg-indigo-"]:active {
    transform: scale(0.98) translateY(0) !important;
    box-shadow: none !important;
    transition: all 120ms ease;
  }
`;

content = content.replace(/\/\* Buttons \*\/[\s\S]*\}\s*\n\}/, newButtons + "\n}");

fs.writeFileSync('src/index.css', content);
console.log("Fixed CSS warnings");
