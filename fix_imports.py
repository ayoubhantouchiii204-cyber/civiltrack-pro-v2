import re
with open('src/pages/Planning.tsx', 'r') as f:
    content = f.read()

if "calculateRemainingDays" not in content:
    content = content.replace("import { CalendarDays, Filter, Plus, Search, ArrowLeft, Save, X, Edit, Trash2, LayoutList, Calendar, CheckCircle2, AlertTriangle, Clock, Printer, Download } from 'lucide-react';", "import { CalendarDays, Filter, Plus, Search, ArrowLeft, Save, X, Edit, Trash2, LayoutList, Calendar, CheckCircle2, AlertTriangle, Clock, Printer, Download } from 'lucide-react';\nimport { calculateRemainingDays } from '../utils/dateUtils';")
    with open('src/pages/Planning.tsx', 'w') as f:
        f.write(content)
    print("Fixed Planning")

with open('src/utils/printProject.ts', 'r') as f:
    content = f.read()

if "calculateRemainingDays" not in content:
    content = "import { calculateRemainingDays } from './dateUtils';\n" + content
    with open('src/utils/printProject.ts', 'w') as f:
        f.write(content)
    print("Fixed printProject")
