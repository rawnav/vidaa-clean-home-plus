// Only the reference Home module is required. This never contacts a device.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {assemble,nativeHomeModule,sha,privateOutput} from '../build.mjs';
const reference='42ff3268aa9a0e65b1713439c9dad26e6f48c4d7ce1475da1e4364b71c44d9d1';
const base=fileURLToPath(new URL('../',import.meta.url));
function requireFile(file) {
  const info=fs.lstatSync(file);
  if(!info.isFile() || info.nlink!==1) throw Error('Expected a private ordinary file');
  return fs.readFileSync(file);
}
function plusHome(stock){
  const config=JSON.parse(fs.readFileSync(path.join(base,'config.build.example.json'),'utf8'));
  const metadataPath=path.resolve('.private/metadata.json');
  const metadata=fs.existsSync(metadataPath)?JSON.parse(requireFile(metadataPath).toString()):{};
  return assemble(stock,null,config,{homeOnly:true,metadata})['home.js'];
}
const args=process.argv.slice(2);
const native=args[0]==='--native';
if(native)args.shift();
const output=native?'.private/native-home':'.private/plus-home';
function main(){
  const action=args[0];
  if(args.length!==1) throw Error('Unknown mode');
  if(native && action==='--module'){
    // Pure project source only, no private files or device needed.
    fs.writeFileSync('native-home.module.js',nativeHomeModule(),{flag:'wx',mode:0o600});
    console.log('Created native-home.module.js for the VIDAA host. This component alone cannot be installed on a TV.');
    return;
  }
  if(!['--build','--verify'].includes(action)) throw Error('Unknown mode');
  const stockDir=privateOutput('.private/stock');
  const out=privateOutput(output);
  const stock=requireFile(path.join(stockDir,'home.js'));
  if(sha(stock)!==reference) throw Error('Unexpected original');
  const built=native?nativeHomeModule(stock):plusHome(stock);
  const target=path.join(out,'home.js');
  if(action==='--build'){
    fs.mkdirSync(out,{mode:0o700});
    fs.writeFileSync(target,built,{flag:'wx',mode:0o600});
    console.log('Created '+output+'/home.js. Keep it private. Nothing was sent to the TV.');
  }else{
    if(sha(requireFile(target))!==sha(built)) throw Error('Changed candidate');
    console.log('Private Home matches this source and its build inputs.');
  }
}
try{main();}catch{
  console.error(native && args[0]==='--module'
    ? 'Stopped. Check the project source and make sure native-home.module.js does not already exist.'
    : 'Stopped. Check the reference original and private paths. Build requires a fresh '+output+' folder. Verification requires an unchanged build. See '+(native?'docs/NATIVE-HOME.md.':'docs/INSTALL.md.'));
  process.exitCode=1;
}
