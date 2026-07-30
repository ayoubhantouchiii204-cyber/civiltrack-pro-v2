import re
with open('src/pages/Planning.tsx', 'r') as f:
    content = f.read()

replacement = """  const [filterMode, setFilterMode] = useState<string | null>(searchParams.get('filter'));
  
  useEffect(() => {
    if (searchParams.get('filter')) {
      setFilterMode(searchParams.get('filter'));
    }
  }, [searchParams]);

  let filteredTasks = sortedAppTasks.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (t.boqId && t.boqId.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  
  if (filterMode === 'encours') {
    filteredTasks = filteredTasks.filter(t => t.status === 'En cours' || (t.progress > 0 && t.progress < 100));
  } else if (filterMode === 'enretard') {
    filteredTasks = filteredTasks.filter(t => {
      if (t.progress >= 100) return false;
      const end = new Date(t.endDate || 0).getTime();
      return end > 0 && end < new Date().getTime();
    }).sort((a, b) => new Date(a.endDate || 0).getTime() - new Date(b.endDate || 0).getTime());
  }"""

old = """  const filteredTasks = sortedAppTasks.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (t.boqId && t.boqId.toLowerCase().includes(searchTerm.toLowerCase()))
  );"""

if old in content:
    content = content.replace(old, replacement)
else:
    print("Not found in Planning!")

# Let's add UI indicator for the filter
ui_replacement = """        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Rechercher une tâche..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow dark:text-white"
              />
            </div>
            {filterMode && (
               <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-lg text-xs font-bold border border-blue-200 dark:border-blue-800/50">
                 {filterMode === 'encours' ? `Tâches en cours (${filteredTasks.length})` : `Tâches en retard (${filteredTasks.length})`}
                 <button onClick={() => { setFilterMode(null); searchParams.delete('filter'); }} className="ml-1 hover:text-blue-900 dark:hover:text-blue-300">
                   <X className="w-3 h-3" />
                 </button>
               </div>
            )}
          </div>"""

# Try to find the search input block
search_block = """        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Rechercher une tâche..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow dark:text-white"
            />
          </div>"""

if search_block in content:
    content = content.replace(search_block, ui_replacement)
else:
    print("Search block not found in Planning!")

# Also add subtle orange background for delayed rows
row_old = """                  <tr 
                    key={task.id}
                    className={`hover:bg-slate-50 dark:hover:bg-dark-surface transition-colors cursor-pointer group ${isHighlighted ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
                    onClick={() => {
"""

row_new = """                  <tr 
                    key={task.id}
                    className={`hover:bg-slate-50 dark:hover:bg-dark-surface transition-colors cursor-pointer group ${isHighlighted ? 'bg-blue-50 dark:bg-blue-900/20' : ''} ${(filterMode === 'enretard' || (new Date(task.endDate||0).getTime() > 0 && new Date(task.endDate||0).getTime() < new Date().getTime() && task.progress < 100)) ? 'bg-orange-50/50 dark:bg-orange-900/10' : ''}`}
                    onClick={() => {
"""
content = content.replace(row_old, row_new)


with open('src/pages/Planning.tsx', 'w') as f:
    f.write(content)
