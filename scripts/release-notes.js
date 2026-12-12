'use strict';

const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const bootstrap = '562a6bef1ca6074fbfba02bc79a1915aaeaff45a';
const stableTag = /^v(?:0|[1-9]\d*)(?:\.(?:0|[1-9]\d*)){2}$/;

function releaseNotes(tag, previous, repo, mainHead) {
  if (!stableTag.test(tag) || (previous && !stableTag.test(previous))) {
    throw new Error('Expected stable vMAJOR.MINOR.PATCH tags');
  }
  const head = git('rev-parse', 'HEAD');
  if (git('rev-parse', `refs/tags/${tag}^{commit}`) !== head ||
      tag !== `v${JSON.parse(fs.readFileSync('manifest.json')).version}`) {
    throw new Error('Check out the tagged commit with the matching manifest version');
  }
  if (previous && tag.localeCompare(previous, 'en', { numeric: true }) <= 0) {
    throw new Error('New release must be newer than the last published release');
  }
  const base = previous ? `refs/tags/${previous}^{commit}` : bootstrap;
  if (mainHead && mainHead !== git('rev-parse', 'HEAD^')) {
    throw new Error('The bump commit must be based on the selected main HEAD');
  }
  const end = mainHead || head;
  git('merge-base', '--is-ancestor', base, end);
  const commits = git('log', '--reverse', '--format=- %s (`%h`)', `${base}..${end}`);
  if (!commits) throw new Error('No changes since the release baseline');
  const summary = `releases/${tag}.md`;
  return [
    fs.existsSync(summary) ? fs.readFileSync(summary, 'utf8').trim() : '',
    previous ? `### Changes since ${previous}` :
      '### Changes since extension 3.0.3\n\nThis is the first GitHub release. The comparison starts at the 3.0.3 build, not a previous GitHub release.',
    commits,
    `[Full diff](https://github.com/${repo}/compare/${previous || bootstrap}...${tag})`,
  ].filter(Boolean).join('\n\n');
}

if (require.main === module) {
  console.log(releaseNotes(process.argv[2], process.argv[3], process.env.GITHUB_REPOSITORY, process.argv[4]));
}
module.exports = { releaseNotes };
