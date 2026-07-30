import re

with open('src/pages/Dashboard.tsx', 'r') as f:
    content = f.read()

# The incorrect injection starts at:
#   const formatDateTime = (dateString: string) => {
# and ends right before:
#   return (
#     <div 
#       onClick={handleClick}
#       className={`relative overflow-hidden...

block_start = """  const formatDateTime = (dateString: string) => {"""
block_end = """  }, [files, projects]);"""

if block_start in content and block_end in content:
    start_idx = content.find(block_start)
    end_idx = content.find(block_end) + len(block_end)
    block_content = content[start_idx:end_idx]
    
    # Remove it from the incorrect place
    content = content[:start_idx] + content[end_idx:]
    
    # Find the main return for Dashboard
    # It is right after:
    #   // --- Compute Data ---
    #   ...
    #   const currentProject = projects.find(p => String(p.id) === String(selectedProjectId));
    #   if (!project) return ...
    # Let's just find the last "return (" in the main component.
    
    # We can inject it before `  return (` that follows `if (!project) { return (` or `const hasStarted = ...`
    # Let's find:
    #   return (
    #     <div className="space-y-6 h-full flex flex-col relative pb-10 md:pb-0">
    main_return_marker = """  return (
    <div className="space-y-6 h-full flex flex-col relative pb-10 md:pb-0">"""
    
    if main_return_marker in content:
        content = content.replace(main_return_marker, block_content + "\n\n" + main_return_marker, 1)
        print("Fixed scope successfully")
    else:
        print("Could not find main return marker")
        # Let's try another marker
        alt_marker = """  return (
    <div className="space-y-6"""
        if alt_marker in content:
            content = content.replace(alt_marker, block_content + "\n\n" + alt_marker, 1)
            print("Fixed scope successfully with alt marker")
        else:
            print("Could not find alt marker either")
            
    with open('src/pages/Dashboard.tsx', 'w') as f:
        f.write(content)
else:
    print("Block not found")
