const fs = require('fs');
let code = fs.readFileSync('src/pages/Planning.tsx', 'utf-8');

let fromStr = `      const existingTask = currentTasks.find(t => t.boqId === boqItem.id);`;
let toStr = `      let existingTask = currentTasks.find(t => t.boqId === String(boqItem.id));
      if (!existingTask) {
        // Attempt to repair by name or id format
        existingTask = currentTasks.find(t => !t.boqId && (t.id === 'task_' + boqItem.id || t.name === taskName));
        if (existingTask) {
          existingTask.boqId = String(boqItem.id);
          hasChanges = true;
        }
      }`;

code = code.replace(fromStr, toStr);
fs.writeFileSync('src/pages/Planning.tsx', code);
