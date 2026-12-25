// Дополнительный экспорт для просмотра без сервера. Требуется только Node.js.
const fs = require('node:fs');
const path = require('node:path');
process.chdir(__dirname);
const read = file => fs.readFileSync(file, 'utf8');
const types = {woff2:'font/woff2', mp3:'audio/mpeg', svg:'image/svg+xml', webp:'image/webp'};
function embed(file) {
  const type = types[path.extname(file).slice(1)];
  return 'data:' + type + ';base64,' + fs.readFileSync(file).toString('base64');
}
const cats = {};
for (const file of fs.readdirSync('assets/images/cats')) {
  cats[path.parse(file).name] = embed('assets/images/cats/' + file);
}
const styles = ['style','animations'].map(name => read('css/' + name + '.css')).join('\n')
  .replace(/\.\.\/(assets\/[\w./-]+)/g, (_,file) => embed(file));
const js = ['config','game','main'].map(name => read('js/' + name + '.js')).join('\n')
  .replace(/const photo = .*?;/, () => 'const photos = ' + JSON.stringify(cats) + ';const photo = id => photos[id];')
  .replace('assets/images/decorations/kitten.svg', () => embed('assets/images/decorations/kitten.svg'));
const credits = ['CREDITS.md', ...['unbounded','manrope','caveat'].map(f => 'assets/fonts/' + f + '-OFL.txt')]
  .map(read).join('\n').replaceAll('&','&amp;').replaceAll('<','&lt;');
const html = read('index.html')
  .replace(/ *<link rel="(?:preload|stylesheet)".+\n/g, '')
  .replace(/ *<script defer.+\n/g, '')
  .replace(/ *<meta property="og:image.*\n/g, '')
  .replace(/(src|href)="(favicon.svg|assets\/[\w./-]+)"/g, (_,attr,file) => attr + '="' + embed(file) + '"')
  .replace('</head>', () => '<style>\n' + styles + '</style></head>')
  .replace('</body>', () => '<template id="credits">' + credits + '</template>\n<script>\n' + js + '</script></body>');
fs.writeFileSync('Shailushai-Day.html', html);
