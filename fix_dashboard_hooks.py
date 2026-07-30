import re

with open('src/pages/Dashboard.tsx', 'r') as f:
    content = f.read()

# 1. Extract the helper functions and useMemo block
block_start = "  const formatDateTime = (dateString: string) => {"
block_end = "  }, [files, projects]);\n"

start_idx = content.find(block_start)
if start_idx == -1:
    print("Block start not found")
    exit(1)
end_idx = content.find(block_end) + len(block_end)
block_content = content[start_idx:end_idx]

# Remove the block from its current location
content = content[:start_idx] + content[end_idx:]

# 2. Insert it before the early return
early_return = "  if (!projects.length) {"
if early_return in content:
    content = content.replace(early_return, block_content + "\n" + early_return, 1)
    print("Successfully moved block before early return")
else:
    print("Could not find early return")

with open('src/pages/Dashboard.tsx', 'w') as f:
    f.write(content)

