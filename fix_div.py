import re

with open('src/pages/NewProject.tsx', 'r') as f:
    content = f.read()

target = """                </table>
              </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">"""

replacement = """                </table>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">"""

if target in content:
    content = content.replace(target, replacement)
else:
    print("Not found")

with open('src/pages/NewProject.tsx', 'w') as f:
    f.write(content)

