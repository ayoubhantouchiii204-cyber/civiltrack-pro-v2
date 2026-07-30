import re

with open('src/hooks/useNotificationsData.ts', 'r') as f:
    content = f.read()

content = content.replace(
    """                    // Automatically resolve the notification
                    if (!list[existingIdx].isArchived) {
                        list[existingIdx].isResolved = true;
                        list[existingIdx].isRead = true;
                        listChanged = true;
                    }""",
    """                    // Automatically resolve the notification
                    if (!list[existingIdx].isResolved) {
                        list[existingIdx].isResolved = true;
                        list[existingIdx].isRead = true;
                        listChanged = true;
                    }"""
)

with open('src/hooks/useNotificationsData.ts', 'w') as f:
    f.write(content)
