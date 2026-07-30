import re
with open('src/pages/DailyProgress.tsx', 'r') as f:
    content = f.read()

replacement = """  const [filterMode, setFilterMode] = useState<string | null>(searchParams.get('filter'));

  useEffect(() => {
    if (searchParams.get('filter')) {
      setFilterMode(searchParams.get('filter'));
    }
  }, [searchParams]);

  const filteredHistory = projectReports.filter(r => 
    r.date.includes(searchTerm) || 
    (r.observations && r.observations.toLowerCase().includes(searchTerm.toLowerCase()))
  ).filter(r => {
    if (filterMode === 'incidents') {
      return r.issues && r.issues.trim() !== '';
    }
    return true;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());"""

old = """  const filteredHistory = projectReports.filter(r => 
    r.date.includes(searchTerm) || 
    (r.observations && r.observations.toLowerCase().includes(searchTerm.toLowerCase()))
  ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());"""

if old in content:
    content = content.replace(old, replacement)

# Add UI for the filter
ui_replacement = """              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-dark-text-placeholder" />
                  <input
                    type="text"
                    placeholder="Rechercher (date, observ...)"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 theme-input"
                  />
                </div>
                {filterMode === 'incidents' && (
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg text-xs font-bold border border-red-200 dark:border-red-800/50">
                    Incidents Ouverts ({filteredHistory.length})
                    <button onClick={() => setFilterMode(null)} className="ml-1 hover:text-red-900 dark:hover:text-red-300">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>"""

search_block = """              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-dark-text-placeholder" />
                <input
                  type="text"
                  placeholder="Rechercher (date, observ...)"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 theme-input"
                />
              </div>"""

if search_block in content:
    content = content.replace(search_block, ui_replacement)

with open('src/pages/DailyProgress.tsx', 'w') as f:
    f.write(content)
