import {readFileSync,writeFileSync} from 'node:fs';
const read = path=>readFileSync(path,'utf8');
const licenses=['greatvibes','cormorantgaramond'].map(font=>read('assets/'+font+'-OFL.txt')).join('\n');
const media={ttf:'font/ttf',webp:'image/webp',mp3:'audio/mpeg',jpg:'image/jpeg'};
const html=read('card.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+read('style.css')+'\n</style>\n<!--\n'+licenses+'\n-->').replace('<script src="card.js"></script>',()=>'<script>\n'+read('card.js')+'\n</script>').replace(/assets\/[a-z]+\.(ttf|mp3|webp|jpg)/g,(file,ext)=>'data:'+media[ext]+';base64,'+readFileSync(file).toString('base64'));
writeFileSync("index.html",html);
writeFileSync("Маме — С Новым годом!.html",html);

