import re

with open('src/components/reports/ReportGeneratorView.tsx', 'r') as f:
    content = f.read()

target = "import React, { useRef, useEffect } from 'react';"
replacement = "import React, { useRef, useEffect } from 'react';\nimport { calculateRemainingDays } from '../../utils/dateUtils';"

if target in content:
    content = content.replace(target, replacement)
    
with open('src/components/reports/ReportGeneratorView.tsx', 'w') as f:
    f.write(content)

