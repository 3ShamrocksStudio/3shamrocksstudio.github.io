# synth a 34 s home jam: warm-up noodling, a pause, a flubbed run, then a clean A-minor lick, more noodling
import numpy as np, tinysoundfont, soundfile as sf
SR=48000
synth=tinysoundfont.Synth(samplerate=SR)
sfid=synth.sfload(__import__('sys').argv[1] if len(__import__('sys').argv)>1 else 'gu.sf2')
synth.program_select(0,sfid,0,29)   # overdrive guitar
synth.program_select(1,sfid,0,33)   # finger bass
synth.program_select(9,sfid,128,0)  # drums
ev=[]  # (t, ch, note, vel, dur)
A=[45,48,50,52,55,57,60,62,64,67,69,72,74,76,79,81]  # A minor pentatonic
bpm=108; b=60/bpm
rng=np.random.default_rng(3)
# 0-8 s: loose noodling, quiet
t=0.4
while t<8:
    n=int(rng.choice(A[4:11])); ev.append((t,0,n,int(rng.integers(45,70)),b*0.5)); t+=b*float(rng.choice([.5,.75,1]))
# 8-10.5: silence (tuning)
# 10.5-14: flubbed run (wrong notes, uneven)
t=10.5
for n in [57,60,62,63,61,64,66,62,57,58]:
    ev.append((t,0,n,int(rng.integers(40,80)),b*0.3)); t+=b*float(rng.choice([.3,.6,.45]))
# 15-24: the good lick over drums+bass, twice
t0=15.0
lick=[(0,69,1),(.5,72,.5),(1,74,.5),(1.5,76,1),(2.5,74,.5),(3,72,.5),(3.5,69,.5),(4,67,.5),(4.5,69,1.5),
      (6,76,.5),(6.5,79,.5),(7,81,1),(8,79,.5),(8.5,76,.5),(9,74,.5),(9.5,72,.5),(10,69,2)]
for rep in range(2):
    base=t0+rep*12*b
    for beat,n,d in lick: ev.append((base+beat*b,0,n,105,d*b*.95))
for i in range(int(24*b**-1*0)+48):
    tt=t0+i*b*0.5
    if tt>t0+24*b: break
    if i%4==0: ev.append((tt,9,36,100,.1))
    if i%4==2: ev.append((tt,9,38,95,.1))
    ev.append((tt,9,42,60,.05))
    if i%2==0: ev.append((tt,1,33 if (i//8)%2==0 else 31,90,b*.45))
# 25-34: noodling again
t=t0+24*b+1
while t<33:
    n=int(rng.choice(A[3:9])); ev.append((t,0,n,int(rng.integers(40,65)),b*0.5)); t+=b*float(rng.choice([.75,1,1.5]))
DUR=34.0
ev.sort()
out=np.zeros((int(DUR*SR),2),np.float32)
cur=0; offs=[]
import heapq
pending=[]
for (t,ch,n,v,d) in ev:
    heapq.heappush(pending,(t,0,ch,n,v)); heapq.heappush(pending,(t+d,1,ch,n,0))
pos=0
while pending:
    t,kind,ch,n,v=heapq.heappop(pending)
    s=int(t*SR)
    if s>pos:
        buf=synth.generate(s-pos); a=np.frombuffer(buf,np.float32).reshape(-1,2); out[pos:pos+len(a)]=a[:len(out)-pos]; pos=s
    if kind==0: synth.noteon(ch,n,v)
    else: synth.noteoff(ch,n)
if pos<len(out):
    a=np.frombuffer(synth.generate(len(out)-pos),np.float32).reshape(-1,2); out[pos:]=a
out/=np.abs(out).max()*1.12
sf.write('jam.wav',out,SR)
print('ok',len(out)/SR)
