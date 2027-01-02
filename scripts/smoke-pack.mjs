import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const pack = execSync('npm pack --json --silent', { cwd: root, encoding: 'utf8' });
const filename = JSON.parse(pack)[0].filename;
const tgz = path.join(root, filename);
const dir = mkdtempSync(path.join(tmpdir(), 'disruptor2d-pack-'));
try {
  execSync('npm init -y', { cwd: dir, stdio: 'ignore' });
  execSync(`npm install ${JSON.stringify(tgz)}`, { cwd: dir, stdio: 'inherit' });
  execSync(`node --input-type=module -e "import { createWasmWorld } from 'disruptor2d'; const w=await createWasmWorld({capacity:8,fixedDt:1/60}); const b=w.addBody({x:0,y:0,vx:1,width:1,height:1}); w.step(1); console.log(JSON.stringify(w.readPosition(b)));"` , { cwd: dir, stdio: 'inherit' });
} finally {
  rmSync(dir, { recursive: true, force: true });
  rmSync(tgz, { force: true });
}
