// Tests V2.1.95 : aperçu du lien partagé (titre, description, image) et présentations à jour. Lancés par run.js
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
const h=fs.readFileSync(path.join(R,'index.html'),'utf8'),U='https://auto-manag-kves.github.io/Auto-Manag-KVES/';
const m=k=>{const r=h.match(new RegExp('<meta (?:property|name)="'+k+'" content="([^"]*)">'));return r?r[1]:''};
T('titre et description présents',m('og:title').length>10&&m('og:description').length>40&&m('description')===m('og:description'));
T('description assez courte pour les aperçus (160 caractères)',m('description').replace(/&#39;/g,"'").length<=160);
T('adresse de l\'application',m('og:url')===U);
const img=m('og:image');T('image : adresse complète et fichier présent',img.startsWith(U)&&fs.existsSync(path.join(R,img.slice(U.length))));
const b=fs.readFileSync(path.join(R,img.slice(U.length)));let i=2,w=0,t=0;while(i<b.length&&!w){if(b[i]!==255)break;const c=b[i+1];if(c>=0xC0&&c<=0xC3){t=b.readUInt16BE(i+5);w=b.readUInt16BE(i+7)}i+=2+b.readUInt16BE(i+2)}
T('image : taille annoncée exacte, moins de 300 Ko',String(w)===m('og:image:width')&&String(t)===m('og:image:height')&&b.length<3e5);
T('grande image sur X (twitter:card)',m('twitter:card')==='summary_large_image');
T('présentations : aucun numéro de version détaillé périmé',['README.md','README.en.md','README.ar.md','README.darija.md'].every(f=>!/(Version|الإصدار) 2\.\d+\.\d+/.test(fs.readFileSync(path.join(R,f),'utf8'))));
console.log(`\napercu-lien : ${ok} OK, ${ko} échec(s)`);process.exit(ko?1:0);
