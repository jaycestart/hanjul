# 사람 둘의 그림: 몸·머리·머리카락(투명)을 한 장(2048x1024 + 투명 512)으로. 이름표 색: 0 남자, 1 여자
import numpy as np
from PIL import Image
D='downloads/rocketbox/'
for i,(a,k) in enumerate((('Male_Adult_10','m024'),('Female_Adult_04','f004'))):
    op=lambda n,s,m='RGB':Image.open(f'{D}{a}/{k}_{n}_{s}.tga').convert(m)
    C=Image.new('RGB',(2048,1024));N=Image.new('RGB',(2048,1024))
    for j,p in enumerate(('body','head')):
        c,n,s=op(p,'color'),op(p,'normal'),np.asarray(op(p,'specular').resize((1024,1024),Image.LANCZOS)).astype('f4').max(2)/255
        nn=np.asarray(n.resize((1024,1024),Image.LANCZOS)).copy();nn[...,2]=np.clip((.9 if j==0 else .72)-s*(.55 if j==0 else .6),.25,1)*255
        C.paste(c.resize((1024,1024),Image.LANCZOS),(j*1024,0));N.paste(Image.fromarray(nn),(j*1024,0))
    C.save(f'assets/p{i}_c.webp',quality=86,method=5);N.save(f'assets/p{i}_n.webp',quality=86,method=5)
    o=op('opacity','color','RGBA');print(a,o.size,np.asarray(o)[...,3].mean());o.resize((512,512),Image.LANCZOS).save(f'assets/p{i}_o.webp',quality=86,method=5)
    g=Image.new('RGB',(1500,500));g.paste(C.resize((1000,500)),(0,0));q=Image.new('RGB',o.size,(255,0,255));q.paste(o,(0,0),o);g.paste(q.resize((500,500)),(1000,0));g.save(f'art/tmp/p{i}.jpg')
