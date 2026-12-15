'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const vm = require('node:vm');
const root = path.join(__dirname, '..', 'public');
function page(file) {
 const dom = new JSDOM(fs.readFileSync(path.join(root,file),'utf8'),{url:'http://localhost:3000/'+file,runScripts:'outside-only',pretendToBeVisual:true});
 dom.window.matchMedia = () => ({matches:false});
 vm.runInContext(fs.readFileSync(path.join(root,'js/common.js'),'utf8'),dom.getInternalVMContext());
 return dom;
}
const run = (dom, file) => vm.runInContext(fs.readFileSync(path.join(root,'js',file),'utf8'),dom.getInternalVMContext());
const tick = () => new Promise(resolve => setTimeout(resolve,20));
test('theme changes mountain filter; burger closes with Escape and returns focus',()=>{
 const dom=page('index.html'); const {document:d}=dom.window;
 const style=d.createElement('style');style.textContent=fs.readFileSync(path.join(root,'final.css'),'utf8');d.head.append(style);
 const scene=d.querySelector('.scene');
 assert.match(dom.window.getComputedStyle(scene).filter,/brightness\(0?\.47\)/);
 d.querySelector('.theme-toggle').click();
 assert.equal(d.body.classList.contains('light-theme'),true);
 assert.match(dom.window.getComputedStyle(scene).filter,/brightness\(1\)/);
 d.querySelector('.theme-toggle').click();assert.equal(d.body.classList.contains('light-theme'),false);
 const burger=d.querySelector('.js-burger');burger.click();assert.equal(burger.getAttribute('aria-expanded'),'true');
 d.dispatchEvent(new dom.window.KeyboardEvent('keydown',{key:'Escape'}));assert.equal(burger.getAttribute('aria-expanded'),'false');assert.equal(d.activeElement,burger);
 dom.window.close();
});
test('catalogue loads API data, supports IDs above eight, search, modal and error/retry',async()=>{
 const dom=page('destinations.html');const {document:d}=dom.window;
 let fail=false;
 dom.window.requestJson=async()=>{if(fail)throw new Error('Test server unavailable');return [{id:12,name:'Almaty Test',category:'city',image:'assets/photos/almaty.jpg',description:'A destination from the API.',photoAuthor:'Author',photoLicense:'CC0',photoSource:'https://example.com',photoLicenseUrl:'https://example.com'}]};
 const dialog=d.querySelector('dialog');dialog.showModal=()=>dialog.setAttribute('open','');dialog.close=()=>{dialog.removeAttribute('open');dialog.dispatchEvent(new dom.window.Event('close'))};
 run(dom,'destinations.js');await tick();assert.equal(d.querySelectorAll('.destination-card').length,1);
 d.querySelector('.save-button').click();assert.deepEqual(JSON.parse(dom.window.localStorage.getItem('qadam-favourites')),[12]);
 const opener=d.querySelector('.details-button');opener.click();assert.equal(d.querySelector('#dialog-title').textContent,'Almaty Test');d.querySelector('#close-dialog').click();assert.equal(d.activeElement,opener);
 const search=d.querySelector('#destination-search');search.value='missing';search.dispatchEvent(new dom.window.Event('input'));assert.equal(d.querySelectorAll('.destination-card').length,0);
 fail=true;await dom.window.loadDestinations();assert.match(d.querySelector('#catalog-status').textContent,/unavailable/);
 fail=false;search.value='';await dom.window.loadDestinations();assert.equal(d.querySelectorAll('.destination-card').length,1);
 dom.window.close();
});
test('form sends numeric guests; resets after success but keeps inputs after API failure',async()=>{
 const dom=page('about.html');const {document:d}=dom.window;let payload;let failure=false;
 dom.window.requestJson=async(route,options)=>{payload=JSON.parse(options.body);if(failure)throw new Error('Test database unavailable');return {id:42,name:payload.name}};
 run(dom,'about.js');
 function fill(){d.querySelector('#traveller-name').value='Demo Traveller';d.querySelector('#traveller-email').value='demo@example.com';d.querySelector('#trip-date').value='2099-01-01';d.querySelector('#trip-guests').value='2';d.querySelector('#trip-message').value='A test enquiry.'}
 const form=d.querySelector('#trip-form');fill();form.dispatchEvent(new dom.window.Event('submit',{cancelable:true}));await tick();assert.equal(payload.guests,2);assert.equal(d.querySelector('#traveller-name').value,'');assert.match(d.querySelector('#form-status').textContent,/#42/);
 failure=true;fill();form.dispatchEvent(new dom.window.Event('submit',{cancelable:true}));await tick();assert.equal(d.querySelector('#traveller-name').value,'Demo Traveller');assert.match(d.querySelector('#form-status').textContent,/unavailable/);assert.equal(form.querySelector('button[type=submit]').disabled,false);
 dom.window.close();
});
test('admin renders requests as text and supports add/delete operations',async()=>{
 const dom=page('admin.html');const {document:d}=dom.window;let cards=[{id:12,name:'Demo Walk',category:'city',image:'assets/photos/almaty.jpg'}];const calls=[];
 dom.window.confirm=()=>true;
 dom.window.requestJson=async(route,options={})=>{calls.push([route,options.method||'GET']);if(route==='/api/trip-requests')return[{id:1,name:'<script>unsafe</script>',email:'qa@example.com',date:'2099-01-01',guests:2,message:'<img src=x>',createdAt:'2026-12-14T00:00:00Z'}];if(options.method==='DELETE'){cards=[];return null}if(options.method==='POST'){const item=JSON.parse(options.body);cards.push({...item,id:13});return {...item,id:13}}return cards};
 run(dom,'admin.js');await tick();assert.equal(d.querySelectorAll('.request-card').length,1);assert.equal(d.querySelector('.request-card script'),null);assert.equal(d.querySelector('.request-card h3').textContent,'<script>unsafe</script>');
 d.querySelector('.delete-button').click();await tick();assert.equal(d.querySelectorAll('.admin-destination').length,0);assert.ok(calls.some(([route,method])=>route==='/api/destinations/12'&&method==='DELETE'));
 d.querySelector('#admin-name').value='New Walk';d.querySelector('#admin-category').value='city';d.querySelector('#admin-image').value='assets/photos/almaty.jpg';d.querySelector('#admin-description').value='A new destination description.';
 d.querySelector('#destination-form').dispatchEvent(new dom.window.Event('submit',{cancelable:true}));await tick();assert.equal(d.querySelectorAll('.admin-destination').length,1);assert.match(d.querySelector('#admin-form-status').textContent,/saved/);dom.window.close();
});
