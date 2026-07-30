import re
with open('src/pages/Photos.tsx', 'r') as f:
    content = f.read()

# Add a useEffect to handle scrolling
scroll_effect = """  const { photos: globalPhotos } = usePhotos();

  useEffect(() => {
    const photoId = new URLSearchParams(window.location.search).get('photoId');
    if (photoId && processedPhotos.length > 0) {
      setTimeout(() => {
        const el = document.getElementById(`photo-${photoId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('ring-4', 'ring-blue-500', 'ring-offset-2', 'ring-offset-white', 'dark:ring-offset-slate-900', 'transition-all', 'duration-1000');
          setTimeout(() => {
            el.classList.remove('ring-4', 'ring-blue-500', 'ring-offset-2', 'ring-offset-white', 'dark:ring-offset-slate-900');
          }, 3000);
        }
      }, 500);
    }
  }, [processedPhotos.length]); // Only run once when photos are loaded"""

old_scroll = """  const { photos: globalPhotos } = usePhotos();"""

if old_scroll in content:
    content = content.replace(old_scroll, scroll_effect)

# Find the photo div to add the ID
old_photo_div = """                      <div                         key={photo.id}                         className="relative aspect-video rounded-lg overflow-hidden group cursor-pointer border border-slate-200 dark:border-dark-border"                        onClick={() => {                          const index = flatPhotos.findIndex(p => p.id === photo.id);                          setSelectedPhotoIndex(index);                        }}                      >"""

new_photo_div = """                      <div 
                        key={photo.id}
                        id={`photo-${photo.id}`}
                        className="relative aspect-video rounded-lg overflow-hidden group cursor-pointer border border-slate-200 dark:border-dark-border"
                        onClick={() => {
                          const index = flatPhotos.findIndex(p => p.id === photo.id);
                          setSelectedPhotoIndex(index);
                        }}
                      >"""

if old_photo_div in content:
    content = content.replace(old_photo_div, new_photo_div)
else:
    print("Could not find old_photo_div!")
    # Let's try regex
    pattern = re.compile(r'<div\s+key=\{photo\.id\}\s+className="relative aspect-video rounded-lg overflow-hidden group cursor-pointer border border-slate-200 dark:border-dark-border"\s+onClick=\{[^}]+\}\s+>', re.DOTALL)
    
    def repl(m):
        return m.group(0).replace('key={photo.id}', 'key={photo.id}\n                        id={`photo-${photo.id}`}')
    
    content = pattern.sub(repl, content)

with open('src/pages/Photos.tsx', 'w') as f:
    f.write(content)
