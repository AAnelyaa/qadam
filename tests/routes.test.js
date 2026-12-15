'use strict';
// Express routing with a controlled pool double. This is not a live-PostgreSQL test.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const mocks = require('node-mocks-http');
const { today } = require('../server/validation');
const dbPath = require.resolve('../server/db');
let calls=[];let fail=false;let found=true;
require.cache[dbPath]={id:dbPath,filename:dbPath,loaded:true,exports:{query:async(sql,values)=>{calls.push({sql,values});if(fail)throw new Error('Private database details');if(sql.startsWith('DELETE'))return {rowCount:found?1:0,rows:[]};if(sql.includes('INSERT'))return {rows:[{id:11,name:values[0]}]};return {rows:[]}}}};
const app=require('../server/app');
function call(method,url,body) {
 const {req,res}=mocks.createMocks({method,url,body},{eventEmitter:EventEmitter});
 return new Promise((resolve,reject)=>{res.once('end',()=>resolve({status:res.statusCode,body:res._getData(),json:()=>res._getJSONData()}));app.handle(req,res,reject)});
}
test('five Express routes: status, validation, parameterisation, empty 204 and safe 500',async()=>{
 let r=await call('GET','/api/destinations');assert.equal(r.status,200);assert.deepEqual(r.json(),[]);
 r=await call('GET','/api/trip-requests');assert.equal(r.status,200);
 calls=[];r=await call('POST','/api/trip-requests',{});assert.equal(r.status,400);assert.equal(calls.length,0);
 const name="Robert'); DROP TABLE destinations; --";
 r=await call('POST','/api/trip-requests',{name,email:'demo@example.com',date:today(),guests:2,message:'<script>test</script>'});assert.equal(r.status,201);assert.equal(calls.at(-1).values[0],name);assert.equal(calls.at(-1).sql.includes(name),false);assert.match(calls.at(-1).sql,/\$1/);
 r=await call('POST','/api/destinations',{name:'Test Walk',category:'city',image:'assets/photos/almaty.jpg',description:'A destination for the API test.'});assert.equal(r.status,201);assert.equal(calls.at(-1).values.length,8);
 r=await call('DELETE','/api/destinations/11');assert.equal(r.status,204);assert.equal(r.body,'');assert.deepEqual(calls.at(-1).values,[11]);
 found=false;r=await call('DELETE','/api/destinations/11');assert.equal(r.status,404);
 r=await call('DELETE','/api/destinations/nope');assert.equal(r.status,400);
 r=await call('GET','/api/unknown');assert.equal(r.status,404);
 const original=console.error;let logged=false;console.error=()=>{logged=true};fail=true;
 try{r=await call('GET','/api/destinations');assert.equal(r.status,500);assert.equal(logged,true);assert.equal(String(r.body).includes('Private'),false)}finally{console.error=original;fail=false}
});
