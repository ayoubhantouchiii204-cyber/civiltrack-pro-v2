import re
with open('src/pages/Planning.tsx', 'r') as f:
    content = f.read()

# Target to remove
old_filter = """  if (!selectedProject) return null; // loading state if projectId passed but not yet found

  const [filterMode, setFilterMode] = useState<string | null>(searchParams.get('filter'));
  
  useEffect(() => {
    if (searchParams.get('filter')) {
      setFilterMode(searchParams.get('filter'));
    }
  }, [searchParams]);

  let filteredTasks = sortedAppTasks.filter(t => """

new_filter = """  if (!selectedProject) return null; // loading state if projectId passed but not yet found

  let filteredTasks = sortedAppTasks.filter(t => """

if old_filter in content:
    content = content.replace(old_filter, new_filter)

# Target to insert
insert_target = """  const [pendingTasks, setPendingTasks] = useState<any[]>([]);"""
new_insert = """  const [pendingTasks, setPendingTasks] = useState<any[]>([]);
  const [filterMode, setFilterMode] = useState<string | null>(searchParams.get('filter'));
  
  useEffect(() => {
    if (searchParams.get('filter')) {
      setFilterMode(searchParams.get('filter'));
    }
  }, [searchParams]);"""

if insert_target in content:
    content = content.replace(insert_target, new_insert)
    
with open('src/pages/Planning.tsx', 'w') as f:
    f.write(content)
print("Planning hooks patched")
