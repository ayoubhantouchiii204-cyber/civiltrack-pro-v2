import re

with open('src/pages/Planning.tsx', 'r') as f:
    content = f.read()

svg_code = """
      <svg style={{ position: 'absolute', width: 0, height: 0 }} aria-hidden="true">
        <defs>
          {ganttTasks.map(t => {
             if (t.progress >= 100) return null;
             const overlaps = projectSuspensions.filter(sus => t.start <= sus.end && t.end >= sus.start);
             if (overlaps.length === 0) return null;

             const dur = t.end.getTime() - t.start.getTime();
             if (dur <= 0) return null;
             
             let overlapsSorted = overlaps.map(sus => {
                 return {
                    start: Math.max(sus.start.getTime(), t.start.getTime()),
                    end: Math.min(sus.end.getTime(), t.end.getTime())
                 };
             }).filter(o => o.start < o.end).sort((a,b) => a.start - b.start);
             
             if (overlapsSorted.length === 0) return null;

             const renderStops = (workColor: string, pauseColor: string) => {
                 let stops = [];
                 let lastStop = 0;
                 overlapsSorted.forEach((overlap, i) => {
                    const startPct = ((overlap.start - t.start.getTime()) / dur) * 100;
                    const endPct = ((overlap.end - t.start.getTime()) / dur) * 100;
                    
                    if (startPct > lastStop) {
                      stops.push(<stop key={`w1-${i}`} offset={`${lastStop}%`} stopColor={workColor} />);
                      stops.push(<stop key={`w2-${i}`} offset={`${startPct}%`} stopColor={workColor} />);
                    }
                    
                    stops.push(<stop key={`p1-${i}`} offset={`${startPct}%`} stopColor={pauseColor} />);
                    stops.push(<stop key={`p2-${i}`} offset={`${endPct}%`} stopColor={pauseColor} />);
                    
                    lastStop = endPct;
                 });
                 if (lastStop < 100) {
                    stops.push(<stop key={`we1`} offset={`${lastStop}%`} stopColor={workColor} />);
                    stops.push(<stop key={`we2`} offset={`100%`} stopColor={workColor} />);
                 }
                 return stops;
             };

             return (
               <React.Fragment key={t.id}>
                 <linearGradient id={`prog-grad-${t.id}`} x1="0" y1="0" x2="1" y2="0">
                   {renderStops('#3b82f6', '#cbd5e1')}
                 </linearGradient>
                 <linearGradient id={`bg-grad-${t.id}`} x1="0" y1="0" x2="1" y2="0">
                   {renderStops('#cbd5e1', '#f1f5f9')}
                 </linearGradient>
               </React.Fragment>
             );
          })}
        </defs>
      </svg>
"""

pattern = re.compile(r'(<div className="space-y-6 h-full flex flex-col">)')

if pattern.search(content):
    content = pattern.sub(r'\1\n' + svg_code, content)
    print("SVG injected")
else:
    print("Pattern not found!")

with open('src/pages/Planning.tsx', 'w') as f:
    f.write(content)

