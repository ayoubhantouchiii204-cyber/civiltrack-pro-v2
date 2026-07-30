import re

with open('src/pages/Dashboard.tsx', 'r') as f:
    content = f.read()

old_format = """  const formatSize = (bytes: number) => {
    if (!bytes) return '';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };"""

new_format = """  const formatSize = (bytes: number) => {
    if (!bytes || isNaN(bytes) || bytes === 0) return '';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };"""

if old_format in content:
    content = content.replace(old_format, new_format, 1)

with open('src/pages/Dashboard.tsx', 'w') as f:
    f.write(content)

print("formatSize patched")
