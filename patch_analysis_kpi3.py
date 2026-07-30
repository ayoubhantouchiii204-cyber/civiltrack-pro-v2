import re
with open('src/pages/Analysis.tsx', 'r') as f:
    content = f.read()

replacement = """  useEffect(() => {
    const focus = new URLSearchParams(window.location.search).get('focus');
    if (focus) {
      setFocusSection(focus);
      setTimeout(() => {
        const kpiEl = document.getElementById(`kpi-${focus}Progress`);
        const chartEl = document.getElementById('section-progress');
        
        if (kpiEl) {
          kpiEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          kpiEl.classList.add('ring-4', 'ring-blue-500', 'ring-offset-2', 'ring-offset-white', 'dark:ring-offset-slate-900', 'transition-all', 'duration-1000');
          setTimeout(() => {
            kpiEl.classList.remove('ring-4', 'ring-blue-500', 'ring-offset-2', 'ring-offset-white', 'dark:ring-offset-slate-900');
          }, 3000);
          setActiveKpi(`${focus}Progress`);
        }
        
        if (chartEl) {
          chartEl.classList.add('ring-4', 'ring-blue-500', 'ring-offset-2', 'ring-offset-white', 'dark:ring-offset-slate-900', 'rounded-xl', 'transition-all', 'duration-1000');
          setTimeout(() => {
            chartEl.classList.remove('ring-4', 'ring-blue-500', 'ring-offset-2', 'ring-offset-white', 'dark:ring-offset-slate-900');
          }, 3000);
        }
      }, 500);
    }
  }, []);"""

old = """  useEffect(() => {
    const focus = new URLSearchParams(window.location.search).get('focus');
    if (focus) {
      setFocusSection(focus);
      setTimeout(() => {
        const el = document.getElementById(`kpi-${focus}Progress`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('ring-4', 'ring-blue-500', 'ring-offset-2', 'ring-offset-white', 'dark:ring-offset-slate-900', 'rounded-xl', 'transition-all', 'duration-1000');
          setTimeout(() => {
            el.classList.remove('ring-4', 'ring-blue-500', 'ring-offset-2', 'ring-offset-white', 'dark:ring-offset-slate-900');
          }, 3000);
          setActiveKpi(`${focus}Progress`);
        }
      }, 500);
    }
  }, []);"""

if old in content:
    content = content.replace(old, replacement)
    with open('src/pages/Analysis.tsx', 'w') as f:
        f.write(content)
    print("Patched Analysis.tsx again")
else:
    print("Not found!")
