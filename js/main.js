'use strict';
const $ = selector => document.querySelector(selector);
const photo = id => 'assets/images/cats/' + id + '.webp';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const personalize = text => text.replaceAll('{name}', gift.name).replaceAll('{nickname}', gift.nickname);

document.querySelectorAll('[data-name]').forEach(el => el.textContent = gift.name);
document.querySelectorAll('[data-nick]').forEach(el => el.textContent = gift.nickname);
$('.paper h2').textContent = gift.letterTitle;
for (const line of [...gift.letter, gift.signature]) {
  const p = document.createElement('p');
  p.textContent = personalize(line);
  $('.paper').append(p);
}

// Музыка стартует только по действию посетителя, даже при сохранённом выборе.
const music = $('#music'), meow = $('#meow'), sound = $('#sound');
let enabled = false;
try { enabled = localStorage.getItem('shailushai:sound') === 'on'; } catch {}
music.volume = .75;
meow.volume = .75;
function syncSound() {
  sound.setAttribute('aria-pressed', String(enabled));
  sound.querySelector('span').textContent = enabled ? 'Звук вкл.' : 'Звук выкл.';
  try { localStorage.setItem('shailushai:sound', enabled ? 'on' : 'off'); } catch {}
}
function playMusic() {
  if (enabled && music.paused) music.play().catch(error => {
    if (error.name === 'AbortError') return;
    enabled = false;
    syncSound();
    $('#soundStatus').textContent = 'Не удалось включить музыку. Нажми ещё раз.';
  });
}
function playMeow() {
  if (!enabled || !meow.paused) return;
  meow.currentTime = 0;
  meow.play().catch(() => {});
}
syncSound();
sound.addEventListener('click', () => {
  enabled = !enabled;
  syncSound();
  if (enabled) playMusic();
  else { music.pause(); meow.pause(); }
});

function pulse(element, animation = 'bounce') {
  element.classList.remove(animation);
  void element.offsetWidth;
  element.classList.add(animation);
}
function burst(element, kind) {
  if (reduced.matches) return;
  const heart = kind === 'hearts';
  const rect = element.getBoundingClientRect();
  const colors = ['#e19199','#e9b13a','#94ac7c','#ee9c5f','#bb5b6c'];
  for (let i = 0; i < (heart ? 11 : 38); i++) {
    const piece = document.createElement('span');
    piece.setAttribute('aria-hidden','true');
    piece.className = 'particle' + (heart ? ' heart' : '');
    if (heart) piece.textContent = '♥';
    else piece.style.background = colors[i % colors.length];
    piece.style.top = rect.top + rect.height * .35 + 'px';
    piece.style.left = rect.left + rect.width * .5 + 'px';
    document.body.append(piece);
    const x = (Math.random() - .5) * Math.min(innerWidth, heart ? 380 : 720);
    const y = -(85 + Math.random() * 175);
    const end = heart ? y - 60 : 185;
    piece.animate([
      {transform:'scale(.5)'},
      {transform:'translate('+x*.75+'px,'+y+'px) rotate('+(heart ? -12 : 220)+'deg)', opacity:1, offset:.48},
      {transform:'translate('+x+'px,'+end+'px) rotate('+(heart ? 15 : 480)+'deg)', opacity:0}
    ], {duration:1000 + Math.random()*670, easing:'ease-out'}).onfinish = () => piece.remove();
  }
}

$('#no').addEventListener('click', () => {
  playMusic();
  playMeow();
  $('#guard').src = photo(65);
  $('#guard').alt = 'Изумлённый серый кот проверяет документы';
  $('#question').textContent = 'Мяу. Документы предъявите';
  $('#yes span').textContent = 'Ладно, пропускаю';
  $('#no').hidden = true;
  $('.annotation').hidden = true;
  $('#gate').classList.add('alt');
  pulse($('.portrait'));
  $('#question').focus({preventScroll:true});
});
$('#yes').addEventListener('click', () => {
  playMusic();
  $('#gate').hidden = true;
  $('#album').hidden = false;
  window.scrollTo({top:0,behavior:'instant'});
  $('#hello h1').focus({preventScroll:true});
});

// Альбом и секретное окно используют общий диалог с нативным управлением фокусом.
const guests = [
  [78, 'Кот вытянул обе лапы вверх', 'Когда у Шайлушая день рождения'],
  [70, 'Кот облизывается', 'Я принёс подарок, но съел его по дороге'],
  ['sad', 'Плачущий рыжий кот', '{name}, не грусти. Это незаконно'],
  ['grumpy', 'Grumpy Cat недоволен весельем', 'Я тут отвечаю за веселье'],
  [92, 'Кот перед тортом со свечкой', 'Пришёл ради торта, остался ради {name}'],
  [57, 'Кот с широко раскрытыми глазами', 'Желаю много денег. Мне тоже'],
  [31, 'Рыжий кот с открытой пастью', 'Мяу. С днём рождения'],
  [8, 'Серьёзный полосатый кот', 'Этот кот гордится тобой']
];
const credits = {
  sad: ['EasternVirginia', 'CC BY-SA 4.0', 'by-sa/4.0', 'Sad_Cat.jpg'],
  grumpy: ['Gage Skidmore', 'CC BY-SA 4.0', 'by-sa/4.0', 'Grumpy_Cat_meme_example.jpg'],
  burger: ['Or Hiltch', 'CC BY 2.0', 'by/2.0', 'I_can_has_cheezburger.jpg']
};
const dialog = $('#viewer');
function showPicture(id, alt, caption, secret = false) {
  $('#full').src = photo(id);
  $('#full').alt = alt;
  $('#caption').textContent = personalize(caption);
  $('#viewer h2').hidden = !secret;
  const credit = $('#credit');
  credit.replaceChildren();
  if (credits[id]) {
    const [author, license, path, file] = credits[id];
    const source = document.createElement('a'), terms = document.createElement('a');
    source.href = 'https://commons.wikimedia.org/wiki/File:' + file;
    source.textContent = author;
    terms.href = 'https://creativecommons.org/licenses/' + path + '/';
    terms.textContent = license;
    credit.append(source, ' · ', terms, ' · WebP');
  }
  dialog.showModal();
}
guests.forEach(([id, alt, caption], i) => {
  const button = document.createElement('button');
  button.className = 'polaroid';
  const img = new Image();
  img.loading = 'lazy';
  img.alt = alt;
  img.src = photo(id);
  button.append(img, personalize(caption));
  if ([0,2,4,6,7].includes(i)) {
    const tape = document.createElement('span');
    tape.className = 'tape';
    button.append(tape);
  }
  button.addEventListener('click', () => showPicture(id, alt, caption));
  $('.wall').append(button);
});
const secret = document.createElement('button');
secret.id = 'secret';
secret.setAttribute('aria-label','Любопытный кот');
secret.innerHTML = '<img loading="lazy" src="assets/images/decorations/kitten.svg" alt="">';
$('#gallery').append(secret);
secret.addEventListener('click', () => {
  playMeow();
  showPicture('burger', 'Кот просит чизбургер', 'А вообще, {name}, надеюсь, у тебя сегодня действительно хороший день. Ты этого заслуживаешь.', true);
});
$('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => {
  if (e.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
});

// В каждой колоде все элементы выдаются по одному, включая границу циклов.
function deck(items) {
  let pool = [], last;
  return () => {
    if (!pool.length) {
      pool = [...new Set(items)];
      for (let i = pool.length - 1; i > 0; --i) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i],pool[j]] = [pool[j],pool[i]];
      }
      if (pool.length > 1 && pool[pool.length-1] === last) pool.reverse();
    }
    last = pool.pop();
    return last;
  };
}
const wishes = deck(gift.wishes);
const portraits = deck([1,16,48,50,74,76,93,131,51,54,85,65,47,31,88]);
let drawn = 0;
$('#draw').addEventListener('click', () => {
  $('#wish').textContent = personalize(wishes());
  $('#oracle').src = photo(portraits());
  pulse($('.note'), 'turn');
  drawn = drawn % gift.wishes.length + 1;
  $('#progress').textContent = drawn + ' из ' + gift.wishes.length;
  if (drawn === 1) playMeow();
});

$('#blow').addEventListener('click', () => {
  $('#blow').disabled = true;
  const delay = reduced.matches ? 0 : 165;
  document.querySelectorAll('.flames i').forEach((flame,i) => {
    setTimeout(() => flame.classList.add('out'), delay*i);
  });
  setTimeout(() => {
    $('.cake').alt = 'Праздничный торт с погасшими свечами';
    $('.happy').hidden = $('#granted').hidden = false;
    $('#blow').hidden = true;
    burst($('.cake'), 'confetti');
    playMeow();
  }, delay*6);
}, {once:true});

initPetGame({photo, playMeow, pulse, burst});
$('#hug').addEventListener('click', () => {
  const cat = $('#flowers');
  const hugged = cat.getAttribute('src') === photo(117);
  cat.src = photo(hugged ? 118 : 117);
  cat.alt = hugged ? 'Кот с цветами показывает язык' : 'Кот с букетом красных тюльпанов';
  pulse($('#final figure'));
  burst($('#hug'), 'hearts');
  playMeow();
});

// Экранная версия и PNG создаются из одного холста. Внешних изображений здесь нет.
async function makeCertificate() {
  const canvas = $('#certificate canvas');
  const ctx = canvas.getContext('2d');
  const rights = ['Быть собой.', 'Гладить котов.', 'Есть вкусняшки без объяснений.',
    'Отдыхать без чувства вины.', 'Смеяться над максимально тупыми мемами.'];
  const intro = 'Настоящим подтверждается, что';
  const status = 'является сертифицированным Шайлушаем высшей категории.';
  const association = 'Международная ассоциация котов';
  $('#documentText').append([intro, gift.name, status, 'Особые полномочия:', ...rights, association].join(' '));
  const title = 'ОФИЦИАЛЬНЫЙ СЕРТИФИКАТ';
  await Promise.allSettled(['800 70px Unbounded', '600 46px Manrope', '700 125px Caveat']
    .map(font => document.fonts.load(font, title + gift.name + association)));
  const ink = '#242424', stamp = '#a64250';
  ctx.fillStyle = '#fffaf0';
  ctx.fillRect(0,0,1600,1240);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5;
  ctx.strokeRect(38,38,1524,1164);
  ctx.lineWidth = 2;
  ctx.strokeRect(54,54,1492,1132);
  function line(text, font, x, y, maxWidth = 1370) {
    ctx.font = font;
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y, maxWidth);
  }
  function star(x,y) {
    ctx.save();
    ctx.translate(x,y);
    ctx.beginPath();
    ctx.moveTo(0,-38);
    for (let i = 0; i < 4; i++) {
      ctx.quadraticCurveTo(3,-4,38,0);
      ctx.rotate(Math.PI/2);
    }
    ctx.fillStyle = '#f5d77a';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }
  star(120,126); star(1480,126);
  line(title, '800 67px Unbounded',800,158,1220);
  line(intro,'600 48px Manrope',800,264);
  ctx.fillStyle = '#f3c4c5';
  ctx.fillRect(578,383,444,27);
  line(gift.name,'700 146px Caveat',800,398,1100);
  line(status,'600 47px Manrope',800,490);
  ctx.fillStyle = '#d7e3ca';
  ctx.fillRect(422,547,756,67);
  line('Особые полномочия:', '700 47px Unbounded',800,596);
  rights.forEach((item,i) => line(item,'600 46px Manrope',800,675+i*62));
  ctx.save();
  ctx.translate(1380,1051);
  ctx.rotate(-.32);
  ctx.strokeStyle = ctx.fillStyle = stamp;
  for (const r of [113,97]) {
    ctx.lineWidth = r === 113 ? 7 : 3;
    ctx.beginPath();
    ctx.arc(0,0,r,0,Math.PI*2);
    ctx.stroke();
  }
  ctx.scale(4.2,4.2);
  ctx.translate(-20,-20);
  for (const [x,y,a] of [[6,17,-.4],[15,9,-.15],[26,9,.15],[34,17,.4]]) {
    ctx.beginPath();
    ctx.ellipse(x,y,4,6,a,0,Math.PI*2);
    ctx.fill();
  }
  ctx.fill(new Path2D('M20 17C14 17 12 23 8 27Q2 39 16 36Q20 34 25 36C38 39 35 28 30 24Q25 17 20 17'));
  ctx.restore();
  line(association,'700 61px Caveat',655,1110,1060);
  ctx.fillStyle = ink;
  ctx.fillRect(152,1124,1020,2);
  $('#save').href = canvas.toDataURL('image/png');
}
makeCertificate();
