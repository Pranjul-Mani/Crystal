import {test,expect} from '@playwright/test';
test('manager review persists, replaces same month, and reaches employee timeline',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Continue as manager'}).click();
 await expect(page.getByRole('heading',{name:'Team overview'})).toBeVisible();
 await page.getByRole('textbox',{name:'Search team'}).fill('Aarav');
 await page.getByRole('button',{name:'View / edit'}).click();
 await page.getByRole('radio',{name:'Output quality 5',exact:true}).check();
 await page.getByRole('radio',{name:'Attendance 4',exact:true}).check();
 await page.getByRole('radio',{name:'Teamwork 5',exact:true}).check();
 await page.getByRole('textbox',{name:'Your feedback'}).fill('Great delivery this month. Share a weekly quality checklist with the team.');
 await page.getByRole('button',{name:'Coach my feedback'}).click();
 await expect(page.getByRole('alert')).toContainText('AI coaching needs');
 await page.getByRole('button',{name:'Save changes'}).click();
 await expect(page.getByRole('status')).toContainText('Check-in saved');
 await page.reload();await page.getByRole('button',{name:'Continue as employee'}).click();
 await expect(page.getByText('Great delivery this month. Share a weekly quality checklist with the team.')).toBeVisible();
 await expect(page.locator('.timeline-item')).toHaveCount(3);
 await expect(page.locator('.average-badge').first()).toContainText('4.7');
 await expect(page.getByRole('button',{name:'Check in',exact:true})).toHaveCount(0);
});
test('pending review creation, empty search, and mobile layout',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');await page.getByRole('button',{name:'Continue as manager'}).click();
 await page.getByRole('button',{name:'Needs a check-in'}).click();
 await page.getByRole('textbox',{name:'Search team'}).fill('Karan');
 await page.getByRole('button',{name:'Check in',exact:true}).click();
 for(const name of ['Output quality 3','Attendance 4','Teamwork 4'])await page.getByRole('radio',{name,exact:true}).check();
 await page.getByRole('textbox',{name:'Your feedback'}).fill('Reliable handovers. Next month, add a checklist to each handover.');
 await page.getByRole('button',{name:'Save check-in'}).click();await expect(page.getByRole('status')).toBeVisible();
 await expect(page.getByText('No team members match this view.')).toBeVisible();
 await page.getByRole('button',{name:'Reviewed',exact:false}).first().click();
 await expect(page.getByText('Karan Malhotra')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
});
test('capture desktop and mobile UI',async({page})=>{
 await page.goto('/');await page.screenshot({path:'docs/login.png',fullPage:true,animations:'disabled'});await page.getByRole('button',{name:'Continue as manager'}).click();await page.screenshot({path:'docs/dashboard.png',fullPage:true,animations:'disabled'});
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'docs/mobile.png',fullPage:true,animations:'disabled'});
});

