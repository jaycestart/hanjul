# 뭉게구름 그림 8장(4x2, 한 장 512): R 햇빛 받은 정도, G 하늘빛, A 짙기. 잡음 덩어리에 빛을 통과시켜 계산한다
import numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
N=224
def noise(r,n,o=5,g=.55):
    out=np.zeros((n,n,n),'f4');a=1;s=0
    for k in range(o):
        m=4*2**k+1
        if m>n:break
        q=r.random((m,m,m),dtype='f4');t=np.linspace(0,m-1.001,n);i=t.astype(int);f=(t-i).astype('f4');f=f*f*(3-2*f)
        q=q[i]*(1-f)[:,None,None]+q[i+1]*f[:,None,None];q=q[:,i]*(1-f)[None,:,None]+q[:,i+1]*f[None,:,None];q=q[:,:,i]*(1-f)+q[:,:,i+1]*f
        out+=a*(1-abs(2*q-1));s+=a;a*=g
    return out/s
def one(k):
    r=np.random.default_rng(40+k);n=N;z,y,x=np.meshgrid(*[np.linspace(-1,1,n,dtype='f4')]*3,indexing='ij')
    b=np.full((n,n,n),9,'f4');m=[7,9,6,11,8,5,10,7][k];wide=[1,1,.8,1.1,.9,.6,1.1,.7][k]
    for i in range(m):
        cx=r.uniform(-.52,.52)*wide;h=r.uniform(.2,.36)*(1.15-abs(cx));cy=-.38+h*.75+r.uniform(0,.42)*max(0,1-abs(cx)*2.1)*(1.3 if k in(0,2,5) else .7);cz=r.uniform(-.3,.3)
        b=np.minimum(b,np.sqrt((x-cx)**2+((y-cy)*1.12)**2+(z-cz)**2)/h)
    nz=noise(r,n);d=np.clip((1.12-b)*1.5+(nz-.62)*2.3,0,1)*np.clip((y+.52)*7+(nz-.5)*2,0,1)
    d*=np.clip((.98-np.maximum(np.maximum(abs(x),abs(y)),abs(z)))*9,0,1);d=d.astype('f4')
    dl=2/n;L=np.array([-.45,.8,-.4]);s=np.cumsum(d[:,::-1,:],1)[:,::-1,:]*dl  # 위에서 내려오는 빛
    s2=np.cumsum(d,2)*dl;s=s*.72+s2*.28;sun=.62*np.exp(-15*s)+.3*np.exp(-4*s)+.08*np.exp(-1.*s);sun*=1-np.exp(-d*26-.45)*.35
    amb=.42+.58*np.exp(-2.6*(np.cumsum(d[:,::-1,:],1)[:,::-1,:]*dl))
    ds=d*30*dl;T=np.exp(-np.cumsum(ds,0)+ds);w=T*(1-np.exp(-ds));al=w.sum(0);R=(w*sun).sum(0)/np.maximum(al,1e-4);G=(w*amb).sum(0)/np.maximum(al,1e-4)
    im=np.dstack([R,G,np.zeros_like(R),al])[::-1];return (np.clip(im,0,1)*255).astype('u1')
if __name__=='__main__':
    with ProcessPoolExecutor(3) as e:S=list(e.map(one,range(8)))
    s=512;A=np.zeros((s*2,s*4,4),'u1')
    for i,q in enumerate(S):A[i//4*s:i//4*s+s,i%4*s:i%4*s+s]=np.asarray(Image.fromarray(q,'RGBA').resize((s,s),Image.BICUBIC))
    np.save('art/tmp/cloud.npy',A);g=Image.fromarray(np.dstack([A[...,0],A[...,1],A[...,3]]));g.save('assets/cloud.webp',quality=88,method=5)  # B=짙기
    f=A.astype('f4')/255;bg=np.array([.32,.5,.75]);c=f[...,:1]*np.array([1,.96,.9])+f[...,1:2]*np.array([.22,.27,.36]);o=bg*(1-f[...,3:])+c*f[...,3:];Image.fromarray((np.clip(o,0,1)**(1/2.2)*255).astype('u1')).save('art/tmp/cloud.jpg')
