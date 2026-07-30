import re
with open('src/pages/Photos.tsx', 'r') as f:
    content = f.read()

# Remove the existing useEffect
old_effect = """  useEffect(() => {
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
  }, [processedPhotos.length]); // Only run once when photos are loaded
"""

if old_effect in content:
    content = content.replace(old_effect, "")

# Insert it after reportsMap
insert_target = """  }, [processedPhotos]);

  // When viewing, we want a flat list of photos for next/prev"""

new_effect = """  }, [processedPhotos]);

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
  }, [processedPhotos.length]); // Only run once when photos are loaded

  // When viewing, we want a flat list of photos for next/prev"""

if insert_target in content:
    content = content.replace(insert_target, new_effect)
    with open('src/pages/Photos.tsx', 'w') as f:
        f.write(content)
    print("Patched effect")
else:
    print("Could not find insert target")

