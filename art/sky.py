# 하늘 사진(HDR) → 위쪽만 잘라 8비트로. 해 위치를 찾아 sky.json 에 적는다. 값 = (v/255)^2.2 * 4
import numpy as np,json
from PIL import Image
def hdr(p):
    b=open(p,'rb').read();i=b.index(b'\n\n')+2;e=b.index(b'\n',i);q=b[i:e].split();H,W=int(q[1]),int(q[3]);p=e+1;o=np.zeros((H,W,4),'u1');b=np.frombuffer(b,'u1')
    for y in range(H):
        assert b[p]==2 and b[p+1]==2;p+=4
        for c in range(4):
            x=0
            while x<W:
                n=int(b[p]);p+=1
                if n>128:n-=128;o[y,x:x+n,c]=b[p];p+=1
                else:o[y,x:x+n,c]=b[p:p+n];p+=n
                x+=n
    return o[...,:3].astype('f4')*np.exp2(o[...,3:].astype('f4')-136)
out={}
for k,f,ex in(('day','kloofendal_48d_partly_cloudy_puresky',1),('dusk','industrial_sunset_puresky',1),('night','dikhololo_night',1)):
    a=hdr(f'downloads/polyhaven/hdr/{f}.hdr');H,W=a.shape[:2];l=a@np.array([.3,.55,.15],'f4');m=l[:H//2]
    y,x=np.unravel_index(np.argmax(m),m.shape);hot=m>m.max()*.3;ys,xs=np.nonzero(hot);el=90-(ys.mean()+.5)/H*180;az=(np.median(xs)+.5)/W*360
    md=np.median(m);a=a*(.5/md);col=a[:H//2][hot].mean(0)
    out[k]=dict(az=round(float(az),2),el=round(float(el),2),max=round(float(m.max()/md*.5),1),hor=[round(float(v),3) for v in np.median(a[int(H*.47):H//2],(0,1))],zen=[round(float(v),3) for v in np.median(a[:H//8],(0,1))])
    r=int(H*(.5+.045));v=(np.clip(a[:r]/4,0,1)**(1/2.2)*255+.5).astype('u1');im=Image.fromarray(v);im.save(f'assets/sky_{k}.webp',quality=88,method=5);im.resize((1000,int(1000*r/W))).save(f'art/tmp/sky_{k}.jpg');print(k,out[k],im.size)
json.dump(out,open('art/sky.json','w'))
