# 나무·전나무·풀 그림을 한 장으로(3072x1280). 투명한 곳에도 둘레 색을 번지게 해 가장자리가 검어지지 않는다
import numpy as np
from PIL import Image,ImageFilter
A=Image.new('RGBA',(3072,1280))
for r,k in enumerate(('tree','fir')):
    for i in range(2):
        for j in range(3):A.paste(Image.open(f'art/tmp/{k}{i}_{j}.png').convert('RGBA'),((i*3+j)*512,r*512))
for t in range(3):A.paste(Image.open(f'art/tmp/grass{t}.png').convert('RGBA'),(t*512,1024))
def box(v,s):
    for ax in(0,1):
        q=np.cumsum(np.pad(v,[(s+1,s) if k==ax else (0,0) for k in(0,1)]),ax);n=v.shape[ax];v=(np.take(q,range(2*s+1,2*s+1+n),ax)-np.take(q,range(n),ax))/(2*s+1)
    return v
a=np.asarray(A).astype('f4')/255;al=a[...,3:];out=a[...,:3]*al;W=al.copy();res=a[...,:3].copy();done=al[...,0]>.3;res[~done]=0
for s in(2,4,8,16,40):
    f=lambda v:np.dstack([box(v[...,c],s) for c in range(v.shape[2])])
    c,w=f(out),f(W);m=(~done)&(w[...,0]>.004);res[m]=(c/np.maximum(w,1e-5))[m];done|=m
o=np.dstack([res,al[...,0]]);Image.fromarray((np.clip(o,0,1)*255).astype('u1'),'RGBA').save('assets/plants.webp',quality=84,method=5,exact=True)
