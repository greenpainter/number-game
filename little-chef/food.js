import { recipes } from './recipe.js';
const seq = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('');
const gradient = (id,a,b) => `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const leaf = `<path d="M0 -38Q-32 -69 -51 -61L-28 -33 -51 -27Q-28 -12 0 -31Q26 -11 48 -29L26 -36 46 -63Q22 -60 7 -41L11 -71H-4Z" stroke="#2b874c" fill="#68bf44"/>`;
const shine = `<path d="M-34 -4q3 -12 14 -15" stroke="#fff" opacity=".68" stroke-width="8" fill="none"/>`;
const foods = {
  tomato: `<path d="M0 -39C-69 -78 -89 53 -6 58C80 75 87 -63 0 -39Z" fill="url(#tomato)" stroke="#ad3723"/>${shine}${leaf}`,
  mushroom: `<path d="M-17 3Q-19 34 -34 54Q1 65 34 54Q16 28 17 1Z" fill="#fff4d9" stroke="#be773c"/>
    <path d="M-62 10C-69 -65 74 -79 62 10Q58 29 0 15Q-58 29 -62 10Z" fill="url(#cap)" stroke="#9e512e"/>${shine}
    <path d="M-8 34v9m20-14 2 7" stroke="#e6c28a" fill="none"/>`,
  pepper: `<path d="M0 -26Q-22 -61 2 -72L13 -61Q2 -47 17 -31" fill="#62982e" stroke="#36722e"/>
    <path d="M-13 -37Q-79 -67 -52 30Q-44 71 -18 54Q3 81 24 54Q48 72 57 18Q73 -59 15 -37Q0 -46 -13 -37Z" fill="url(#pepper)" stroke="#268435"/>
    <path d="M-18 -25Q-33 3 -18 54M21 -23Q39 15 24 54" stroke="#318e3c" fill="none"/>${shine}`,
  carrot: `<g transform="rotate(38)">
    <path d="M0 -32Q-51 -46 -50 -71Q-31 -83 -9 -54Q-24 -92 0 -87Q13 -89 11 -58Q43 -89 48 -66Q51 -50 0 -32Z" fill="#6cbe3d" stroke="#447b2a"/>
    <path d="M-44 -19Q-44 -48 0 -44Q48 -45 42 -13L10 73Q0 100 -12 70Z" fill="url(#carrot)" stroke="#c75e0c"/>
    <path d="M-37 -9h19M21 4h13M-22 23h17M9 45h8" stroke="#de7112"/>
    <path d="M-25 -27h17" stroke="#ffde8b" stroke-width="8"/></g>`,
  potato: `<path fill="url(#potato)" stroke="#b47a33" d="M-61 10Q-59 -56 12 -44C70 -44 85 28 32 43Q-67 72 -61 10Z"/>
    <path stroke="#bc752c" stroke-width="7" d="M-22 22l3 -2m30 -42h4m18 31 3 -4m-31 23h4"/>${shine}`,
  onion: `<path d="M0 -67Q-6 -47 -40 -28C-83 -4 -58 60 0 52C65 58 79 -12 34 -31Q12 -41 0 -67Z" fill="url(#onion)" stroke="#b57162"/>
    <path d="M-13 -36Q-55 8 -9 44M18 -32Q59 4 11 43M-10 54l-6 10m24-10 7 9m-16-9v13" fill="none" stroke="#cf8a7b"/>${shine}`,
  banana: `<g transform="rotate(-28)"><path d="M-77 -10Q-21 56 49 -43L46 -60 63 -62 68 -42Q81 -15 49 24C12 67 -60 59 -77 -10Z" fill="url(#banana)" stroke="#bf7715"/>
    <path d="M-60 5Q12 56 57 -27" stroke="#fff3a0" stroke-width="8" fill="none"/>
    <path d="M46 -60l17 -2M-76 -10l3 5" stroke="#64371b" stroke-width="9"/></g>`,
  strawberry: `<path d="M-1 -37Q-72 -54 -54 7Q-44 34 -8 62Q4 71 19 55Q117 -51 -1 -37Z" fill="url(#berry)" stroke="#c12d44"/>
    <path d="M-32 -6l1 4M-4 -8v4M25 -8l-2 4M-17 16l1 4M12 14l-1 4M0 38l-1 3" stroke-width="6" stroke="#ffe699"/>${leaf}`,
  kiwi: `<ellipse cx="-12" cy="-2" rx="50" ry="61" transform="rotate(27)" fill="#b07b42" stroke="#85502e"/>
    <circle cx="13" cy="8" r="51" fill="url(#kiwi)" stroke="#926235" stroke-width="6"/>
    <g transform="translate(13 8)">${seq(15,i=>`<path transform="rotate(${24*i})" d="M0 -23v-5" stroke="#553b29" stroke-width="5"/>`)}
    <ellipse rx="17" ry="21" fill="#fff6bb" stroke="none"/></g>`,
};
export const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  ${gradient('tomato','#ff7360','#ef3226')}${gradient('pepper','#abe556','#37ab37')}
  ${gradient('cap','#efc490','#bd7136')}${gradient('carrot','#ffb02e','#f66a0d')}
  ${gradient('potato','#ffe08c','#e2aa4e')}${gradient('onion','#eb878c','#fff0da')}
  ${gradient('berry','#ff7292','#fb2448')}${gradient('banana','#ffeb6c','#ffbf15')}
  ${gradient('kiwi','#d9f778','#95c739')}${gradient('board','#ffd695','#efa957')}
  ${gradient('pan','#334358','#5b6472')}${gradient('pot','#59d4c3','#25868f')}
  ${gradient('soup','#ffb931','#f78916')}${gradient('bread','#ffdc88','#ec9043')}
  ${gradient('syrup','#e78a24','#c76513')}${gradient('bowl','#fffefa','#c5dde6')}
  ${Object.entries(foods).map(([id,art])=>`<g id="food-${id}" stroke-linecap="round" stroke-linejoin="round" stroke-width="5">${art}</g>`).join('')}
  <g id="spoon" stroke="#8f5127" stroke-width="5">
    <rect x="-12" y="-193" width="24" height="181" rx="12" fill="#e8a65f"/>
    <ellipse rx="32" ry="48" fill="#f2bc72"/><ellipse rx="20" ry="34" stroke="none" fill="#cf8843"/>
    <circle cy="-179" r="4" fill="#85552e" stroke="none"/>
  </g>
</defs></svg>`;

export const use = (id,x=0,y=0,s=1,angle=0) => `<use href="#food-${id}" transform="translate(${x} ${y}) scale(${s}) rotate(${angle})"/>`;
const herbs = (x,y) => `<path transform="translate(${x} ${y})" d="M0 0Q-23 -4 -18 -19Q1 -17 0 0Q8 -23 19 -17Q15 0 0 0Z" fill="#58af42" stroke="#2c8339" stroke-width="3"/>`;

export function pizza(toppings = [0,1,2], baked = true) {
  const tomato = `<circle r="20" fill="#ed4331" stroke="#cf3921" stroke-width="4"/><path d="M-9 -8l1 3m17-4 -2 3m-8 14v3" stroke="#ffb24c" stroke-width="5"/>`;
  const pepper = `<path fill="none" stroke="#4dad3a" stroke-width="11" d="M-17 -10Q-22 -27 -3 -17Q26 -28 17 -3Q21 21 -3 17Q-28 25 -17 -10Z"/>`;
  const parts = [tomato,use('mushroom',0,0,.36),pepper];
  return `<circle r="157" fill="#c96526"/><circle cy="-9" r="154" fill="url(#bread)" stroke="#ef993c" stroke-width="5"/>
    <circle cy="-8" r="132" fill="#f44b1e"/><circle cy="-8" r="122" fill="${baked?'#ffcd48':'#ffeca6'}"/>
    ${seq(8,i=>`<path d="M0 -7L0 -158" transform="rotate(${45*i} 0 -7)" stroke="#d47822" stroke-width="3" opacity=".65"/>`)}
    ${seq(12,i=>`<g transform="rotate(${30*i+11}) translate(0 -${i%2?96:59})">${toppings.includes(i%3)?parts[i%3]:''}</g>`)}
    ${baked ? herbs(5,9)+herbs(-58,30)+herbs(73,-33) : ''}`;
}

const soup = `<path fill="url(#bowl)" stroke="#9bc3c2" stroke-width="6" d="M-166 -18Q-143 141 0 141Q143 141 166 -18Z"/>
  <ellipse cy="-18" rx="170" ry="104" fill="#d8e8ec" stroke="#fff" stroke-width="15"/>
  <ellipse cy="-8" rx="159" ry="88" fill="url(#soup)"/>
  <path d="M-23 -20Q-72 2 -25 18T58 -4Q57 -57 -60 -41Q-94 -34 -93 -11" stroke="#fff0bf" stroke-width="11" fill="none"/>
  ${herbs(10,-3)}${herbs(-76,12)}${herbs(88,18)}
  <path fill="#fa612c" d="M-100 -17l26 8 -8 25 -26 -9ZM66 -37l26 8 -5 20 -25 -5ZM-37 34l26 4 -3 19 -27 -3Z"/>`;

export function stack(layers = 3, finished = true) {
  return `${seq(layers,i=>`<g transform="translate(${i%2*6-3} ${(layers-1)*19 - i*43 + 24})">
    <path d="M-149 0v17a149 73 0 0 0 298 0V0Z" fill="#dc8438" stroke="#af5f2b" stroke-width="4"/>
    <ellipse rx="149" ry="73" fill="url(#bread)" stroke="#ffde84" stroke-width="7"/>
  </g>`)}
  ${finished ? `<path d="M-98 -47Q-79 -103 18 -70T111 -35Q134 -4 91 8V77Q81 98 66 77V25Q60 5 -8 17Q-51 27 -37 76Q-49 104 -63 77L-70 16Q-121 -9 -98 -47Z" fill="url(#syrup)"/>
    ${use('strawberry',-37,-68,.84,-21)}${use('kiwi',31,-63,.68,18)}${use('banana',45,-28,.58,4)}` : ''}`;
}

export function dish(id, plate = true) {
  const art = [pizza(),soup,stack()][id];
  return `${plate ? `<ellipse cy="55" rx="192" ry="127" fill="#c6d8df" stroke="#b7c7d0" stroke-width="6"/><ellipse cy="42" rx="193" ry="126" fill="#fff9f2" stroke="#fff" stroke-width="9"/><ellipse cy="42" rx="169" ry="106" fill="#e4eff4"/>` : ''}${art}`;
}

export function thumbnail(id) {
  return `<svg viewBox="-216 -180 432 376" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${dish(id,false)}</svg>`;
}

export function board(state) {
  const recipe = recipes[state.id];
  return `<rect x="15" y="37" width="930" height="365" rx="73" fill="#b86832"/>
    <rect x="15" y="18" width="930" height="365" rx="73" fill="url(#board)" stroke="#c98147" stroke-width="5"/>
    ${seq(5,i=>`<path d="M85 ${74+i*67}q185 9 330 0t425 -8" stroke="#d9864229" fill="none" stroke-width="8"/>`)}
    <rect x="45" y="47" width="870" height="304" rx="53" fill="none" stroke="#cb8542" stroke-width="5"/>
    <rect x="45" y="52" width="870" height="304" rx="53" fill="none" stroke="#ffe2a2" stroke-width="5"/>
    ${recipe.foods.map((food,i)=>`<g data-food="${i}" transform="translate(${205+i*275} 200)">${produce(food,state.cut.includes(i))}</g>`).join('')}`;
}

export function produce(food,cut) {
  if (cut) return `<ellipse rx="97" ry="39" cy="60" fill="#a55b2944"/>
    <g class="cut">
    ${seq(3,i=>`<g transform="translate(${(i-1)*61} ${i%2 ? 18 : -20}) rotate(${-15+i*24})">
      <path fill="${pieceColors[food]}" stroke-width="6" stroke="#7f401844" d="M-26 -49Q29 -56 33 -18L24 45Q-32 50 -35 19Z"/>
      <path d="M-14 -36l5 43" stroke="#fff6" stroke-width="10"/>
    </g>`)}
    <circle cy="-84" r="27" fill="#29a967" stroke="white" stroke-width="5"/>
    <path d="M-12 -84l8 9 17 -20" stroke="white" stroke-width="7" fill="none"/></g>`;
  return `<ellipse rx="99" ry="33" cy="79" fill="#a55b2944"/>${use(food,0,0,1.65)}
    <path d="M0 -130V132" stroke="#823b2088" stroke-width="11" stroke-dasharray="13 16"/>
    <path d="M0 -130V132" stroke="#fff" stroke-width="6" stroke-dasharray="13 16"/>`;
}

const pieceColors = {tomato:'#ef5034',mushroom:'#fff0c4',pepper:'#74bf39',carrot:'#ff7824',potato:'#ffeda9',onion:'#fdd5c5',banana:'#fff0aa',strawberry:'#ff4750',kiwi:'#95cd38'};

export function toppingBoard(state) {
  return `<rect x="47" y="11" width="260" height="391" rx="68" fill="#d88645"/>
    <rect x="47" width="260" height="383" rx="68" fill="url(#board)"/>
    ${recipes[0].foods.map((item,i)=>`<g class="topping" data-piece="${i}" transform="translate(177 ${67+i*124})">
      <ellipse rx="110" ry="57" fill="#fff9de" stroke="#d18a3c" stroke-width="5"/>
      ${state.topping.includes(i)?'<path d="M-21 0l14 17 33 -35" stroke="#26ac64" stroke-width="13" fill="none"/>':use(item,0,0,.78)}
    </g>`).join('')}
    <g transform="translate(620 203)">
      <circle r="195" cy="12" fill="#a45329"/><circle r="195" fill="url(#board)" stroke="#c47237" stroke-width="6"/>
      <g class="pizza">${pizza(state.topping,state.step==='bake')}</g>
      ${state.step !== 'bake'?'<circle r="171" fill="none" stroke="white" stroke-width="9" stroke-dasharray="19 17"/>':''}
    </g>`;
}

export function stove(state) {
  const stirring = state.step === 'stir';
  return `<g transform="translate(480 198)">
    <rect x="-304" y="-164" width="608" height="362" rx="46" fill="#a8432f"/>
    <rect x="-304" y="-185" width="608" height="354" rx="46" fill="#f36648" stroke="#d94931" stroke-width="5"/>
    <circle cx="241" cy="110" r="31" fill="#763934"/><circle cx="241" cy="104" r="25" fill="#fff8df"/>
    <path d="M241 104l14 -15" stroke="#90382f" stroke-width="8"/>
    <rect x="-269" y="-142" rx="26" width="69" height="265" fill="#dc4934"/>
    ${seq(5,i=>`<rect x="-253" y="${-88+38*i}" width="40" height="16" rx="8" fill="#983629"/>`)}
    <ellipse rx="190" ry="157" cy="29" fill="#66322a"/>
    <g class="flames">${seq(8,i=>`<path d="M-12 0Q-16 -21 1 -38Q26 -12 11 0Q-2 16 -12 0Z" transform="translate(${i*39-133} ${111+32*Math.sin(i*Math.PI/7)})" fill="#ffcb36" stroke="#ff9123" stroke-width="8"/>`)}</g>
    ${stirring ? `<path fill="none" stroke="#45505b" stroke-width="22" d="M-168 21h-46v-66h48M168 21h46v-66h-48"/>
      <path d="M-193 -32v83a193 111 0 0 0 386 0v-83Z" fill="url(#pot)" stroke="#1e7c78" stroke-width="7"/>
      <ellipse cy="-32" rx="193" ry="126" fill="#27565d" stroke="#ceffef" stroke-width="13"/>
      <ellipse cy="-22" rx="180" ry="106" fill="url(#soup)"/>
      <g id="stew" transform="translate(0 -22) scale(1 .58)">
        <g id="swirl">${seq(15,i=>`<rect x="-18" y="${-145+(i%3)*42}" width="35" height="33" rx="8" transform="rotate(${i*24})" fill="${['#ff6d21','#ffe480','#fff4c3','#6fbc3d'][i%4]}"/>`)}
        <path d="M-74 0a75 75 0 1 1 100 71l24 -28m-24 28 35 13" stroke="#fffae0" stroke-width="11" fill="none" stroke-dasharray="20 12"/></g>
      </g><use id="ladle" href="#spoon" transform="translate(39 -5) rotate(56)"/>
      <path class="steam" d="M-77 -77q-17 -16 0 -32t0 -32M-15 -98q-17 -16 0 -32t0 -32M43 -79q-17 -16 0 -32t0 -32" stroke="white" stroke-width="11" opacity=".7" fill="none"/>`
      : `<rect x="131" y="-39" rx="30" width="303" height="66" fill="#424650" stroke="#252936" stroke-width="6"/>
      <rect x="234" y="-41" width="193" height="59" rx="29" fill="url(#board)"/>
      <ellipse cy="-3" rx="196" ry="145" fill="url(#pan)" stroke="#99adbb" stroke-width="11"/>
      <g id="cakes">${stack(state.progress+1,false)}</g>
      <path class="flip-arrow" d="M-31 -71V-132H-59L0 -184L59 -132H31V-71Z" fill="#218b61" stroke="#fff" stroke-width="9"/>`}
  </g>`;
}
