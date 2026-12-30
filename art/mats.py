# 사진 무늬 25가지를 5x5 한 장으로 모은다: mat_c(색) mat_n(결 xy + 거칠기). 작은 것(_s)은 휴대폰용
import numpy as np,sys
from PIL import Image
A,B='downloads/polyhaven/tex/','../solbreak/downloads/polyhaven/tex/';S=768
L=[('concrete_floor_worn_001',B,.0,.62),('concrete_wall_008',B,.35,.6),('asphalt_02',B,.3,.36),('brick_wall_10',B,.75,None),('broken_brick_wall',B,.8,None),('corrugated_iron',B,0,.72),('blue_metal_plate',B,0,.72),('rusty_metal_02',B,.8,None),('metal_plate',B,.12,.5),('wood_planks_grey',B,1,.42),
 ('weathered_brown_planks',A,.85,.5),('bark_brown_02',A,.8,None),('thatch_roof_angled',A,.9,.55),('clay_roof_tiles_02',A,.85,None),('beige_wall_001',B,.4,.72),('leafy_grass',A,.9,None),('dirt',B,.9,.42),('brown_mud_leaves_01',A,.8,None),('snow_02',A,.5,.86),('rock_face_03',A,.7,None),
 ('cliff_side',A,.7,None),('moon_01',A,.5,.55),('denim_fabric',A,0,.6),('damaged_plaster',B,.8,None),(None,None,0,.75)]
C=np.zeros((5*S,5*S,3),'u1');N=np.zeros((5*S,5*S,3),'u1')
for i,(n,d,sat,mean) in enumerate(L):
    y,x=i//5*S,i%5*S
    if n is None:
        r=np.random.default_rng(3);g=r.normal(0,1,(S,S));f=np.fft.fft2(g);k=np.fft.fftfreq(S)[:,None]**2+np.fft.fftfreq(S)[None]**2;h=np.real(np.fft.ifft2(f/(1+k*9e3)));h=(h-h.mean())/h.std()
        c=np.repeat((.75+.025*h)[...,None],3,2);nn=np.dstack([np.full((S,S),.5)]*2+[np.clip(.45+.06*h,0,1)])
    else:
        op=lambda s:np.asarray(Image.open(f'{d}{n}_{s}.jpg').convert('RGB').resize((S,S),Image.LANCZOS)).astype('f4')/255
        c,a,m=op('Diffuse'),op('arm'),op('nor_gl');lum=(c@np.array([.3,.55,.15],'f4'))[...,None];c=lum+(c-lum)*sat
        if mean:c=c*(mean/c.mean())
        c=c*(.45+.55*a[...,:1]);nn=np.dstack([m[...,0],m[...,1],a[...,1]])
    C[y:y+S,x:x+S]=np.clip(c*255,0,255);N[y:y+S,x:x+S]=np.clip(nn*255,0,255)
c,n=Image.fromarray(C),Image.fromarray(N)
c.save('assets/mat_c.webp',quality=80,method=5);n.save('assets/mat_n.webp',quality=82,method=5)
z=(5*384,5*384);c.resize(z,Image.LANCZOS).save('assets/mat_c_s.webp',quality=78,method=5);n.resize(z,Image.LANCZOS).save('assets/mat_n_s.webp',quality=80,method=5)
c.resize((1500,1500)).save('art/tmp/mats.jpg')
