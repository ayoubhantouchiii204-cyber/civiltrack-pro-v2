import re
with open('src/pages/Analysis.tsx', 'r') as f:
    content = f.read()

replacement = """  const [selectedPeriod, setSelectedPeriod] = useState<PeriodType>('month');
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [focusSection, setFocusSection] = useState<string | null>(null);

  useEffect(() => {
    const focus = new URLSearchParams(window.location.search).get('focus');
    if (focus) {
      setFocusSection(focus);
      setTimeout(() => {
        const el = document.getElementById(focus === 'physical' ? 'chart-physical' : 'chart-financial');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('ring-4', 'ring-blue-500', 'ring-offset-2', 'ring-offset-white', 'dark:ring-offset-slate-900', 'rounded-xl', 'transition-all', 'duration-1000');
          setTimeout(() => {
            el.classList.remove('ring-4', 'ring-blue-500', 'ring-offset-2', 'ring-offset-white', 'dark:ring-offset-slate-900');
          }, 3000);
        }
      }, 500);
    }
  }, []);"""

old = """  const [selectedPeriod, setSelectedPeriod] = useState<PeriodType>('month');
  const [showExportMenu, setShowExportMenu] = useState(false);"""

if old in content:
    content = content.replace(old, replacement)

# Now we need to add IDs to the charts
old_chart = """      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print:grid-cols-1">
        <ProgressChart data={data} period={selectedPeriod} />
      </div>"""

new_chart = """      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print:grid-cols-1">
        <div id="chart-physical" className="transition-all duration-500">
          <ProgressChart data={data} period={selectedPeriod} />
        </div>
      </div>"""

if old_chart in content:
    content = content.replace(old_chart, new_chart)

with open('src/pages/Analysis.tsx', 'w') as f:
    f.write(content)
