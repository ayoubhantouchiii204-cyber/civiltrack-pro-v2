import re

with open('src/hooks/useNotificationsData.ts', 'r') as f:
    content = f.read()

content = content.replace("isDeleted?: boolean;", "isDeleted?: boolean;\n  isResolved?: boolean;")

content = content.replace(
    "list[existingIdx].isArchived = true;",
    "list[existingIdx].isResolved = true;\n                        list[existingIdx].isRead = true;"
)

with open('src/hooks/useNotificationsData.ts', 'w') as f:
    f.write(content)
