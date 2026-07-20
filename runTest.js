import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
  
  // Go to projects page
  await page.goto('http://localhost:3000/projects');
  await page.waitForSelector('.group.relative', { timeout: 5000 });
  
  // Click the first project to edit it
  const projectCards = await page.$$('.group.relative');
  console.log(`Found ${projectCards.length} project cards`);
  
  // Actually find the edit button
  await page.goto('http://localhost:3000/projects/edit/1');
  
  await page.waitForSelector('input[name="title"]', { timeout: 5000 });
  
  // Type something in title
  await page.type('input[name="title"]', ' (Edited)');
  
  // Click save
  const buttons = await page.$$('button[type="submit"]');
  console.log(`Found ${buttons.length} submit buttons`);
  await buttons[0].click();
  
  // Wait a bit
  await new Promise(r => setTimeout(r, 2000));
  
  // Verify localStorage
  const data = await page.evaluate(() => localStorage.getItem('civiltrack_projects'));
  console.log('SAVED DATA:', JSON.parse(data)[0].name);
  
  await browser.close();
})();
