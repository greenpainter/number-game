export const vehicles = ['스포츠카','픽업트럭','미니버스'];
export const colors = [['#ed4440','빨강'],['#ff9f09','주황'],['#f9d01d','노랑'],['#1bba86','초록'],['#3188ee','파랑'],['#9853d5','보라'],['#f379ab','분홍']];
export const tireNames = ['은빛 휠','별빛 휠','번개 휠'];
export const sections = ['앞쪽','가운데','뒤쪽'];
const dirt = [[90,301],[208,203],[302,263],[381,133],[414,343],[511,223],[614,270],[693,155],[785,228],[888,313]];

export function arrive(model=0) {
  const mud = dirt.map(([x,y])=>({x,y,clean:false}));
  if (model===1) mud[7]={x:568,y:102,clean:false};
  if (model===2) mud[1]={x:155,y:115,clean:false};
  return {
    model, phase:'tires', mud, finish:[null,null,null],
    wheels:[{bolts:3,rim:null},{bolts:3,rim:null}],
  };
}

export function repair(job, index, rim, installOnly=false) {
  const wheel=job.wheels[index];
  if (job.phase!=='tires' || !wheel || wheel.rim!==null) return false;
  if (wheel.bolts>0) {
    if (installOnly) return false;
    wheel.bolts--;
  } else {
    if (!tireNames[rim]) return false;
    wheel.rim=rim;
    if (job.wheels.every(w=>w.rim!==null)) job.phase='wash';
  }
  return true;
}

// Intersect each muddy patch with the whole sponge stroke, including quick swipes.
export function wash(job,a,b) {
  if (job.phase!=='wash') return [];
  const dx=b.x-a.x, dy=b.y-a.y;
  const cleaned=[];
  for (const [i,spot] of job.mud.entries()) {
    if (spot.clean) continue;
    const x=spot.x-a.x, y=spot.y-a.y;
    const t=Math.min(1,Math.max(0,(x*dx+y*dy)/(dx*dx+dy*dy||1)));
    if ((x-t*dx)**2+(y-t*dy)**2<74**2) {
      spot.clean=true;
      cleaned.push(i);
    }
  }
  if (job.mud.every(s=>s.clean)) job.phase='paint';
  return cleaned;
}

export function paint(job,index,tint) {
  if (job.phase!=='paint' || !sections[index] || !colors[tint] || job.finish[index]===tint) return false;
  job.finish[index]=tint;
  return true;
}

export function depart(job) {
  if (job.phase!=='paint' || job.finish.includes(null)) return false;
  job.phase='drive';
  return true;
}
