/* © KVES · Coach-Mass-KVES : construit app.js depuis app.source.js et met à jour les empreintes.
   Préparation (une fois) : npm i --no-save terser@5.51.4
   Usage : node build.js          (écrit app.js et SIGNATURE-KVES.txt)
           node build.js --check  (vérifie seulement, sans rien écrire) */
var fs = require('fs'), path = require('path'), crypto = require('crypto');
function at(f) { return path.join(__dirname, f); }
function rd(f) { return fs.readFileSync(at(f), 'utf8'); }

(async function () {
  var terser = require('terser'), check = process.argv.indexOf('--check') >= 0;
  var src = rd('app.source.js');
  var app = (await terser.minify(src, { compress: { passes: 2 }, format: { comments: false } })).code;
  var version = (src.match(/var VERSION = '([^']+)'/) || [])[1];
  if (!version) throw new Error('VERSION introuvable dans app.source.js');

  var oldSig = rd('SIGNATURE-KVES.txt');
  var sig = oldSig.replace(/(· version )[0-9.]+/, '$1' + version)
    .replace(/^[0-9a-f]{64}  (.+?)(\r?)$/gm, function (line, f, cr) {
      var data = f === 'app.js' ? Buffer.from(app) : fs.readFileSync(at(f));
      return crypto.createHash('sha256').update(data).digest('hex') + '  ' + f + cr;
    });

  var changed = [];
  if (app !== rd('app.js')) changed.push('app.js');
  if (sig !== oldSig) changed.push('SIGNATURE-KVES.txt');
  if (!changed.length) return console.log('Version ' + version + ' : tout est à jour.');
  if (check) { console.error('Pas à jour : ' + changed.join(', ') + '. Lance : node build.js'); process.exit(1); }
  fs.writeFileSync(at('app.js'), app);
  fs.writeFileSync(at('SIGNATURE-KVES.txt'), sig);
  console.log('Version ' + version + ' : mis à jour : ' + changed.join(', '));
  if (changed.indexOf('SIGNATURE-KVES.txt') >= 0) console.log('IMPORTANT : signe à nouveau la version avec ton outil privé (SIGNATURE-KVES.sig n\'est plus valable).');
})().catch(function (e) { console.error('Échec : ' + e.message); process.exit(1); });
