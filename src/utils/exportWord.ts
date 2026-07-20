import html2canvas from 'html2canvas';

export const exportToWord = async (elementId: string, filename: string) => {
  const element = document.getElementById(elementId);
  if (!element) return;

  try {
    // We clone the element so we can manipulate it for export
    const clone = element.cloneNode(true) as HTMLElement;
    // Append to body temporarily offscreen to render
    clone.style.position = 'absolute';
    clone.style.left = '-9999px';
    clone.style.top = '0';
    clone.style.width = '1200px';
    clone.style.backgroundColor = '#ffffff';
    document.body.appendChild(clone);

    const canvas = await html2canvas(clone, {
      scale: 2,
      useCORS: true,
      logging: false,
    });
    
    document.body.removeChild(clone);

    const imgData = canvas.toDataURL('image/jpeg', 0.9);
    
    const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head><meta charset='utf-8'><title>Report</title></head><body>`;
    const footer = "</body></html>";
    
    const content = `<img src="${imgData}" style="width:100%; max-width:800px;" />`;
    const sourceHTML = header + content + footer;
    
    const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
    const fileDownload = document.createElement("a");
    document.body.appendChild(fileDownload);
    fileDownload.href = source;
    fileDownload.download = filename;
    fileDownload.click();
    document.body.removeChild(fileDownload);
    
  } catch (err) {
    console.error("Export failed", err);
  }
};
