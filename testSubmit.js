import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
  
  await page.goto('http://localhost:3000/projects/edit/1');
  await page.waitForSelector('input[name="title"]', { timeout: 5000 });
  
  const oldData = await page.evaluate(() => localStorage.getItem('civiltrack_projects'));
  console.log('BEFORE SAVE:', JSON.parse(oldData)[0].name);
  
  await page.type('input[name="title"]', ' (Edited)');
  
  await page.click('button[type="submit"]');
  
  await new Promise(r => setTimeout(r, 2000));
  
  const newData = await page.evaluate(() => localStorage.getItem('civiltrack_projects'));
  console.log('AFTER SAVE:', JSON.parse(newData).find(p => p.id == 1).name);
  
  await browser.close();
})();
