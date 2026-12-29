# Original sounds and music made in code for this film (no samples, no outside material).
import numpy as np, os
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=48000; R=np.random.default_rng(7); OUT='sfx'
def save(n,x):
    x=np.atleast_2d(x); x=x if x.shape[0]==2 else np.vstack([x,x]); x=x/ (np.abs(x).max()+1e-9)*.89
    wavfile.write(f'{OUT}/{n}.wav',SR,(x.T*32767).astype(np.int16))
def t_(d): return np.arange(int(SR*d))/SR
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def ir(d=2.2,decay=3.2,seed=1):
    r=np.random.default_rng(seed); t=t_(d); e=np.exp(-decay*t)
    return np.vstack([lp(r.standard_normal(len(t))*e,7000),lp(r.standard_normal(len(t))*e,7000)])
def verb(x,wet=.25,d=2.2,dec=3.2):
    x=np.atleast_2d(x); x=x if x.shape[0]==2 else np.vstack([x,x]); I=ir(d,dec)
    w=np.vstack([fftconvolve(x[i],I[i])[:x.shape[1]] for i in range(2)]); w/= np.abs(w).max()+1e-9
    return x*(1-wet)+w*wet*np.abs(x).max()
# ---- effects
for i in range(3):   # soft impact (hit)
    t=t_(1.4); f=55+i*8; ph=2*np.pi*np.cumsum(f*(1+2.5*np.exp(-t*30)))/SR
    body=np.sin(ph)*np.exp(-t*6); click=hp(R.standard_normal(len(t)),2000)*np.exp(-t*90)*.35; air=bp(R.standard_normal(len(t)),300,3000)*np.exp(-t*14)*.25
    save(f'soft impact {i+1}',verb(body+click+air,.3,1.6,4))
for i in range(2):   # sub drop (slam)
    t=t_(3.2); ph=2*np.pi*np.cumsum(38+70*np.exp(-t*5)+i*4)/SR
    sub=np.sin(ph)*np.exp(-t*1.6); crack=lp(R.standard_normal(len(t)),5000)*np.exp(-t*25)*.6; tail=bp(R.standard_normal(len(t)),120,900)*np.exp(-t*2.5)*.35
    save(f'sub drop deep impact {i+1}',verb(np.tanh(1.6*(sub+crack+tail)),.35,2.8,2.2))
for i in range(3):   # clean whoosh, peak in the middle
    d=.7+i*.12; t=t_(d); env=np.sin(np.pi*t/d)**3; n=R.standard_normal((2,len(t)))
    fc=600+2600*np.sin(np.pi*t/d)**2; y=np.zeros_like(n)
    for c in range(2):
        for k in range(0,len(t),480):  # moving band
            s=slice(k,k+480); y[c,s]=bp(n[c,max(0,k-2000):k+480],max(200,fc[k]*.5),min(16000,fc[k]*1.6))[-len(n[c,s]):]
    pan=np.vstack([1-.4*t/d,.6+.4*t/d]); save(f'clean whoosh {i+1}',y*env*pan)
for i in range(3):   # ui click tick
    t=t_(.25); f=2400+i*500; y=np.sin(2*np.pi*f*t)*np.exp(-t*60)+.5*np.sin(2*np.pi*f*2.01*t)*np.exp(-t*90)+hp(R.standard_normal(len(t)),4000)*np.exp(-t*300)*.3
    save(f'ui click tick {i+1}',verb(y,.2,.8,8))
t=t_(2.4); f=200*np.exp(np.log(8)*t/2.4); ph=2*np.pi*np.cumsum(f)/SR   # riser
y=(np.sin(ph)+.3*np.sin(2*ph))*(t/2.4)**2+bp(R.standard_normal(len(t)),800,9000)*(t/2.4)**3*.6
save('riser build up 1',verb(y*np.minimum(1,(2.4-t)*30),.3))
for i in range(2):   # pop
    t=t_(.3); ph=2*np.pi*np.cumsum(500+900*np.exp(-t*40)+i*80)/SR; save(f'pop bubble {i+1}',verb(np.sin(ph)*np.exp(-t*25),.25,1,6))
# ---- music: 120 bpm, A minor, follows the film: question 0-3, curve 3-7, pills 7-10, turn 10.5, end 13.6
D=40.2; t=t_(D); b=.5
def note(m): return 440*2**((m-69)/12)
def pad(ms,a,z,gain=1.):
    y=np.zeros((2,len(t))); s=int(a*SR); e=min(len(t),int(z*SR)); tt=t[s:e]-a; L=z-a
    env=np.minimum(1,tt/.6)*np.minimum(1,(L-tt)/.5)
    for m in ms:
        for c,det in ((0,-.06),(1,.06)):
            ph=2*np.pi*note(m)*2**(det/12)*tt; y[c,s:e]+=(np.sin(ph)+.35*np.sin(2*ph+.3)+.15*np.sin(3*ph))*env*gain
    return y
Am,F_,C_,G_,Dm=[57,60,64],[53,57,60],[60,64,67],[55,59,62],[50,57,62,65]
chords=[(0,4,Am,.45),(4,6,F_,.55),(6,8,G_,.6),(8,9.5,G_+[65],.7),(9.5,13,C_+[72],1.)]
x=13
while x<27: [chords.append((x+i*2,x+i*2+2,c,.75)) for i,c in enumerate([Am,F_,C_,G_]) if x+i*2<27]; x+=8
chords+= [(27,29,Am,.6),(29,31,F_,.6),(31,33,Dm,.75),(33,35.5,G_+[65],.85),(35.5,D,C_+[72],.95)]
mus=np.zeros((2,len(t)))
for a,z,ms,g in chords: mus+=pad(ms,a,min(D,z+.4),g); mus+=pad([ms[0]-24],a,min(D,z+.4),g*1.3)
mus[0]=lp(mus[0],2200); mus[1]=lp(mus[1],2200)
arp=np.zeros((2,len(t)))
for k in range(int(4/(b/2)),int(39/(b/2))):
    st=k*b/2; ms=[c for c in chords if c[0]<=st<c[1]] or [chords[-1]]; m=ms[0][2][k%len(ms[0][2])]+12
    s0=int(st*SR); n=min(len(t)-s0,int(.6*SR)); tt=t[:n]; y=np.sin(2*np.pi*note(m)*tt)*np.exp(-tt*7)*(.3 if st<13 or 27<=st<31 else .5)
    arp[k%2,s0:s0+n]+=y; arp[1-k%2,s0:s0+n]+=y*.5
kick=np.zeros(len(t))
for k in range(int(13/b),int(35.5/b)):
    if 27<=k*b<31 and k%2: continue
    s0=int(k*b*SR); tt=t[:int(.4*SR)]; kick[s0:s0+len(tt)]+=np.sin(2*np.pi*np.cumsum(45+90*np.exp(-tt*35))/SR)*np.exp(-tt*9)*(.6 if k%2 else .9)
mus=mus*.35+arp*.5+np.vstack([kick,kick])*.8
mus=verb(mus,.35,3,1.8)
fade=np.ones(len(t)); fade[t>39.3]=np.maximum(0,1-(t[t>39.3]-39.3)/.8); fade[t<.3]=t[t<.3]/.3
mus*=fade; wavfile.write('audio/music.wav',SR,(mus.T/np.abs(mus).max()*.8*32767).astype(np.int16)); print('ok')
