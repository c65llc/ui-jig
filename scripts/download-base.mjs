// Repoint a staged Almanac config and its matching lock to the public base.
import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';

const prefix = process.argv[2];
const config = readFileSync(prefix + '.yaml', 'utf8');
const lock = JSON.parse(readFileSync(prefix + '.lock.json', 'utf8'));
const base = parse(config).extends;
if (base.repo !== '.' || ['name', 'repo', 'commit', 'path'].some(key => base[key] !== lock.extends[key])) {
  throw new Error('Unexpected base or stale lock for ' + prefix);
}
const repo = 'https://github.com/c65llc/ui-jig.git';
const updated = config.replace(/^  repo: \.$/m, '  repo: ' + repo);
if (parse(updated).extends.repo !== repo) throw new Error('Cannot locate extends.repo in ' + prefix);
lock.extends.repo = repo;
writeFileSync(prefix + '.yaml', updated);
writeFileSync(prefix + '.lock.json', JSON.stringify(lock, null, 2) + '\n');
