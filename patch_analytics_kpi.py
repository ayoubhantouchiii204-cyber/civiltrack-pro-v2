import re
with open('src/components/analytics/AnalyticsKPIs.tsx', 'r') as f:
    content = f.read()

old = """        <Card 
          key={index} 
          className=" border-[1.5px] border-slate-200 dark:border-dark-border cursor-pointer hover:border-blue-400 hover: transition-all"
          onClick={() => onKpiClick && onKpiClick(kpi.id)}
        >"""

new = """        <Card 
          key={index}
          id={`kpi-${kpi.id}`}
          className=" border-[1.5px] border-slate-200 dark:border-dark-border cursor-pointer hover:border-blue-400 hover: transition-all"
          onClick={() => onKpiClick && onKpiClick(kpi.id)}
        >"""

if old in content:
    content = content.replace(old, new)
    with open('src/components/analytics/AnalyticsKPIs.tsx', 'w') as f:
        f.write(content)
    print("Patched AnalyticsKPIs")
