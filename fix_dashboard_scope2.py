import re

with open('src/pages/Dashboard.tsx', 'r') as f:
    content = f.read()

block_start = """  const formatDateTime = (dateString: string) => {"""
block_end = """  }, [files, projects]);"""

if block_start in content and block_end in content:
    start_idx = content.find(block_start)
    end_idx = content.find(block_end) + len(block_end)
    block_content = content[start_idx:end_idx]
    
    # Remove it from the incorrect place
    content = content[:start_idx] + content[end_idx:]
    
    main_return_marker = """  return (
    <div id="dashboard-content\""""
    
    if main_return_marker in content:
        content = content.replace(main_return_marker, block_content + "\n\n" + main_return_marker, 1)
        print("Fixed scope successfully")
    else:
        print("Could not find main return marker")
            
    with open('src/pages/Dashboard.tsx', 'w') as f:
        f.write(content)
else:
    print("Block not found")
