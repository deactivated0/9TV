import fs from 'node:fs';
import path from 'node:path';

const output = '_site';
fs.rmSync(output, {recursive:true, force:true});
fs.mkdirSync(output, {recursive:true});
for (const file of ['index.html','site.css','site.js']) {
  fs.copyFileSync(path.join('website',file),path.join(output,file));
}
// Refresh release links when building on GitHub. The committed HTML provides
// a usable snapshot for offline builds and during temporary API failures.
if (process.env.GITHUB_REPOSITORY) {
  try {
    const response = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}/releases?per_page=10`, {
      headers: {Accept:'application/vnd.github+json', ...(process.env.GH_TOKEN ? {Authorization:'Bearer '+process.env.GH_TOKEN} : {})}
    });
    if (!response.ok) throw Error('GitHub API returned '+response.status);
    const release=(await response.json()).find(r=>!r.draft);
    const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const assets=(release?.assets||[]).filter(a=>!/sha256|\.json|\.sig|\.asc|source|sbom|\.txt|screenshots/i.test(a.name)).slice(0,8);
    const section=release ? `<section class="section" id="downloads"><div class="section-head"><span class="eyebrow">Distribution</span><h2>Downloads</h2></div><p class="lead">Release ${escape(release.tag_name)}. <a class="text-link" href="${escape(release.html_url)}">Release notes ↗</a></p><ul class="downloads">${assets.map(a=>`<li><a href="${escape(a.browser_download_url)}">${escape(a.name)} <span aria-hidden="true">↓</span></a></li>`).join('')}</ul></section>` : '';
    const html=fs.readFileSync(path.join(output,'index.html'),'utf8').replace(/<!-- releases:start -->[\s\S]*?<!-- releases:end -->/,`<!-- releases:start -->${section}<!-- releases:end -->`);
    fs.writeFileSync(path.join(output,'index.html'),html);
  } catch(error) {
    console.warn('Using committed release links:',error.message);
  }
}
for (const {source,destination} of JSON.parse(fs.readFileSync('website/media.json','utf8'))) {
  if (path.isAbsolute(source) || source.split('/').includes('..') || path.isAbsolute(destination) || destination.split('/').includes('..')) throw Error('Invalid media path');
  const target=path.join(output,destination);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.copyFileSync(source,target);
}
console.log('Built static site in '+output);
