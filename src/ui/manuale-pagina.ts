// Il manuale come pagina a sé, da leggere o mandare agli amici. Si crea con: npm run manuale
import { CAPITOLI, copertina } from './manuale.ts';
document.getElementById('libro')!.innerHTML = copertina() + `<nav class="capitoli">${CAPITOLI.map(c => `<a href="#c-${c.id}">${c.nome}</a>`).join('')}</nav>` + CAPITOLI.map(c => `<section class="pagina" id="c-${c.id}"><h2>${c.nome}</h2>${c.html()}</section>`).join('');
