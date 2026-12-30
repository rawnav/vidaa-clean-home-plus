import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {sha} from '../build.mjs';
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'plus-offline-'));
try {
  const home='self._V_M_={launcher:function(){return {route:[]}}};';
  const source=fs.readFileSync('scripts/home-only.mjs','utf8');
  const run=(...args)=>spawnSync(process.execPath,[path.join(temp,'scripts/home-only.mjs'),...args],{cwd:temp});
  fs.mkdirSync(path.join(temp,'scripts'));
  for(const name of ['build.mjs','config.build.example.json','LICENSE','LICENSE-SCOPE.md','LICENSE.alvidaa.txt','LICENSE.free-my-tv.txt','LICENSE.metal-fx.txt','launcher']){
    fs.cpSync(name,path.join(temp,name),{recursive:true});
  }
  fs.mkdirSync(path.join(temp,'web'));
  fs.copyFileSync('web/summit.webp',path.join(temp,'web/summit.webp'));
  fs.mkdirSync(path.join(temp,'.private/stock'),{recursive:true});
  fs.writeFileSync(path.join(temp,'.private/stock/home.js'),home);
  const script=path.join(temp,'scripts/home-only.mjs');
  fs.writeFileSync(script,source);
  assert.equal(run('--native','--module').status,0);
  const pure=fs.readFileSync(path.join(temp,'native-home.module.js'),'utf8');
  assert.ok(!pure.includes(home));
  assert.notEqual(run('--native','--module').status,0);
  assert.notEqual(run('--native','--build').status,0);
  assert.notEqual(run('--build').status,0);
  fs.writeFileSync(script,source.replace(/const reference='[a-f0-9]{64}'/,"const reference='"+sha(home)+"'"));
  assert.equal(run('--native','--build').status,0);
  assert.equal(run('--native','--verify').status,0);
  assert.notEqual(run('--native','--build').status,0);
  assert.notEqual(run('--verify').status,0,'Plus must reject the native-only candidate');
  const native=path.join(temp,'.private/native-home/home.js');
  assert.equal(fs.statSync(native).mode&0o077,0);
  assert.equal(fs.readFileSync(native,'utf8').replace(home,''),pure);
  fs.appendFileSync(native,'// changed');
  assert.notEqual(run('--native','--verify').status,0);
  assert.equal(run('--build').status,0);
  assert.equal(run('--verify').status,0);
  assert.notEqual(run('--build').status,0);
  const dest=path.join(temp,'.private/plus-home/home.js');
  assert.equal(fs.statSync(dest).mode&0o077,0);
  fs.appendFileSync(dest,'// changed');
  assert.notEqual(run('--verify').status,0);
  fs.unlinkSync(dest);
  fs.symlinkSync('../stock/home.js',dest);
  assert.notEqual(run('--verify').status,0);
  console.log('Home-only assembly, refusal and integrity checks passed');
}finally{fs.rmSync(temp,{recursive:true,force:true});}
