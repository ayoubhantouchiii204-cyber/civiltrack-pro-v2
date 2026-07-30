import re

with open('src/pages/NewProject.tsx', 'r') as f:
    content = f.read()

import_statement = "import { recalculateProjectDates } from '../utils/dateUtils';\n"
if "recalculateProjectDates" not in content:
    content = content.replace("import React, { useState, useEffect } from 'react';", "import React, { useState, useEffect } from 'react';\n" + import_statement)

# Now find where we save the project in NewProject.tsx
# In handleSubmit, we have:
# const finalProjectData = { ...formData, ... };
# We find:
"""
      // Add or Update Project
      let updatedProjects;
      if (isEditMode) {
        updatedProjects = projects.map((p: any) => p.id === id ? { ...p, ...finalProjectData } : p);
      } else {
"""
# We will wrap the saved project with recalculateProjectDates

replace_target = "if (isEditMode) {\n        updatedProjects = projects.map((p: any) => p.id === id ? { ...p, ...finalProjectData } : p);"
replace_with = "if (isEditMode) {\n        updatedProjects = projects.map((p: any) => p.id === id ? recalculateProjectDates({ ...p, ...finalProjectData }) : p);"

if replace_target in content:
    content = content.replace(replace_target, replace_with)

replace_target2 = "updatedProjects = [...projects, newProject];"
replace_with2 = "updatedProjects = [...projects, recalculateProjectDates(newProject)];"

if replace_target2 in content:
    content = content.replace(replace_target2, replace_with2)

with open('src/pages/NewProject.tsx', 'w') as f:
    f.write(content)

