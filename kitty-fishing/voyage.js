export const places = ['등대섬', '산호섬', '눈꽃섬'];
export const fish = [
  // Name, length range (cm), back, belly, fins and pattern.
  ['참돔', 22, 68, '#fa5a54', '#fff2c8', '#e63942', 'dots'],
  ['고등어', 20, 44, '#1589bd', '#e0ffff', '#1662a2', 'waves'],
  ['복어', 12, 33, '#ffae12', '#fff6cc', '#ff8725', 'spots'],
  ['돌돔', 19, 57, '#91b7cb', '#e6f8ff', '#344d7d', 'bars'],
  ['흰동가리', 5, 11, '#ff6814', '#ffb33c', '#fa5514', 'clown'],
  ['블루탱', 10, 30, '#2661fa', '#4fdcf8', '#ffcd12', 'blue'],
  ['나비고기', 9, 20, '#ffba0c', '#fff7b2', '#ff9a13', 'butterfly'],
  ['앵무고기', 21, 51, '#03b9af', '#a5f89d', '#fa589a', 'parrot'],
  ['연어', 45, 88, '#ce4248', '#ffc1a9', '#154f65', 'salmon'],
  ['대구', 30, 94, '#9e8252', '#fff2ae', '#895538', 'cod'],
  ['청어', 17, 35, '#7666bc', '#c6faff', '#5856aa', 'herring'],
  ['참치', 60, 155, '#24458e', '#d7fcff', '#ffc62c', 'tuna'],
];

export const lines = {
  depart: '출발! 물고기 그림자를 찾아봐요.',
  guide: '바다를 누르면 배가 움직여요. 물고기를 눌러 볼까요?',
  cast: '풍덩! 물고기가 오고 있어요.',
  bite: '물었다! 얼른 당겨요!',
  book: '어떤 물고기를 잡았을까요?',
  chart: '어느 섬으로 갈까요?',
  port: '항구로 돌아왔어요.',
  arrival: places.map(name => name + '에 도착했어요!'),
  caught: fish.map(([name]) => '우와! ' + name + ('참돔 돌돔 블루탱'.split(' ').includes(name) ? '을' : '를') + ' 잡았어요!'),
};
export const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
export const spots = [{x: 6, z: 1}, {x: 35, z: 1}, {x: 64, z: 1}];
export const dock = {x: 0, z: 0};
export const region = x => clamp(Math.round((x - spots[0].x) / 29), 0, 2);
export const storageKey = 'kitty-fishing-v1';

export function readLog(value) {
  let data;
  try { data = JSON.parse(value); } catch {}
  return fish.map(([, min, max], i) => {
    const record = data?.[i];
    return Number.isSafeInteger(record?.count) && record.count > 0 &&
      Number.isInteger(record.best) && record.best >= min && record.best <= max
        ? {count: record.count, best: record.best} : {count: 0, best: 0};
  });
}

export class Voyage {
  constructor(log = readLog(null)) {
    this.log = log;
    this.last = -1;
    this.pos = {...dock};
    this.phase = 'dock';
    this.elapsed = 0;
    this.direction = 1;
    this.speed = 0;
  }
  get zone() { return region(this.pos.x); }
  get found() { return this.log.filter(entry => entry.count).length; }
  get progress() { return clamp(this.elapsed / this.duration, 0, 1); }
  enter(phase, duration = 1) {
    this.phase = phase;
    this.elapsed = 0;
    this.duration = duration;
  }
  travel(destination) {
    if (!['sail', 'dock'].includes(this.phase)) return;
    this.start = {...this.pos};
    this.target = destination === -1 ? dock : spots[destination];
    this.direction = this.target.x < this.pos.x ? -1 : 1;
    this.enter('travel', Math.min(5, 1.7 + Math.abs(this.target.x - this.pos.x) * .07));
  }
  steer(x, z) {
    if (this.phase !== 'sail') return;
    this.target = {x: clamp(x, 2.3, 75), z: clamp(z, -3, 6)};
    if (Math.abs(this.target.x - this.pos.x) > .1) this.direction = this.target.x < this.pos.x ? -1 : 1;
  }
  cast(direction = 1, random = Math.random) {
    if (this.phase !== 'sail') return;
    this.target = null;
    this.speed = 0;
    this.direction = direction;
    const here = [0, 1, 2, 3].map(n => this.zone * 4 + n);
    const missing = here.filter(i => !this.log[i].count);
    const options = missing.length ? missing : here.filter(i => i !== this.last);
    const id = options[Math.floor(random() * options.length)];
    const [, min, max] = fish[id];
    this.hooked = {id, length: min + Math.floor(random() * (max - min + 1))};
    this.enter('cast', 2.65);
  }
  pull() {
    if (this.phase === 'bite') this.enter('reel', 1.1);
  }
  resume() {
    if (this.phase === 'catch') this.enter('sail');
  }
  tick(dt) {
    this.elapsed += dt;
    const {target, pos} = this;
    if (this.phase === 'sail' && target) {
      const dx = target.x - pos.x, dz = target.z - pos.z;
      const distance = Math.hypot(dx, dz);
      this.speed = Math.min(3.8, this.speed + dt * 8, Math.sqrt(13 * distance));
      const step = Math.min(1, this.speed * dt / (distance || 1));
      pos.x += dx * step;
      pos.z += dz * step;
      if (distance < .02) { this.target = null; this.speed = 0; }
    } else if (this.phase === 'travel') {
      const t = this.progress;
      const f = t * t * (3 - 2 * t);
      this.speed = 24 * t * (1 - t);
      pos.x = this.start.x + (target.x - this.start.x) * f;
      pos.z = this.start.z + (target.z - this.start.z) * f;
      if (t === 1) {
        this.direction = 1;
        this.target = null;
        this.enter(target === dock ? 'dock' : 'sail');
      }
    } else if (this.phase === 'cast' && this.progress === 1) {
      this.enter('bite');
    } else if (this.phase === 'reel' && this.progress === 1) {
      const {id, length} = this.hooked;
      const record = this.log[id];
      this.hooked.first = !record.count;
      this.hooked.newBest = length > record.best;
      record.count++;
      record.best = Math.max(length, record.best);
      this.last = id;
      this.enter('catch');
    }
  }
}
