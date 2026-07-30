with open('src/contexts/SettingsContext.tsx', 'r') as f:
    content = f.read()

content = content.replace(
    't: (key: string) => string;',
    't: (key: string, fallback?: string) => string;'
)

old_t = """  const t = (key: string) => {
    return translations[language][key as keyof typeof translations["fr"]] || key;
  };"""

new_t = """  const t = (key: string, fallback?: string) => {
    return (translations[language] as any)[key] || fallback || key;
  };"""

content = content.replace(old_t, new_t)

with open('src/contexts/SettingsContext.tsx', 'w') as f:
    f.write(content)
