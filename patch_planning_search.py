import re
with open('src/pages/Planning.tsx', 'r') as f:
    content = f.read()

ui_replacement = """              <div className="flex items-center gap-4 w-full sm:w-auto">
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-dark-text-placeholder" />
                  <input 
                    type="text" 
                    placeholder="Rechercher une tâche..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 theme-input"
                  />
                </div>
                {filterMode && (
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-lg text-xs font-bold border border-blue-200 dark:border-blue-800/50">
                    {filterMode === 'encours' ? `En cours (${filteredTasks.length})` : `En retard (${filteredTasks.length})`}
                    <button onClick={() => { setFilterMode(null); }} className="ml-1 hover:text-blue-900 dark:hover:text-blue-300">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
                <button 
                  onClick={() => { setIsSelectionMode(true); setShowGantt(false); }}"""

search_block = """              <div className="flex items-center gap-4 w-full sm:w-auto">
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-dark-text-placeholder" />
                  <input 
                    type="text" 
                    placeholder="Rechercher une tâche..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 theme-input"
                  />
                </div>
                <button 
                  onClick={() => { setIsSelectionMode(true); setShowGantt(false); }}"""

if search_block in content:
    content = content.replace(search_block, ui_replacement)
    with open('src/pages/Planning.tsx', 'w') as f:
        f.write(content)
    print("Patched Planning search block")
else:
    print("Search block not found in Planning!")
