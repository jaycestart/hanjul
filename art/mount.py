# 눈산 지형: erode.mjs 가 깎은 땅을 높이 그림(16비트를 두 칸에)과 결·그늘 그림을 만든다. 가운데 골짜기는 길을 위해 비운다
import numpy as np
from PIL import Image
n=512;r=np.random.default_rng(12)
def nz(m,seed):
    q=np.random.default_rng(seed).random((m+1,m+1));t=np.linspace(0,m-1e-6,n);i=t.astype(int);f=t-i;f=f*f*f*(f*(f*6-15)+10);a=q[i]*(1-f)[:,None]+q[i+1]*f[:,None];return a[:,i]*(1-f)+a[:,i+1]*f
# 가로 x -260..260, 세로 z 150..470
X,Z=np.meshgrid(np.linspace(-260,260,n),np.linspace(150,470,n));ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
KY,KX=np.fft.fftfreq(n)[:,None]*n/320,np.fft.fftfreq(n)[None]*n/520;K=np.hypot(KX,KY)
def band(f,seed): # 파장 1/f 미터쯤의 매끈한 잡음, 격자 티가 없다
    g=np.fft.fft2(np.random.default_rng(seed).normal(size=(n,n)));v=np.real(np.fft.ifft2(g*np.exp(-((K-f)/(f*.45))**2)));return v/v.std()
q=np.fromfile('art/tmp/mount.f32','f4').reshape(2,n,n);H=q[0].astype('f8');k0=np.fft.fftfreq(n);H=np.maximum(0,np.real(np.fft.ifft2(np.fft.fft2(np.pad(H,0))*np.exp(-2*(np.pi*1.0)**2*(k0[:,None]**2+k0[None]**2)))));W=np.maximum(q[1],1);H*=150/H.max() if H.max()>150 else 1
print('높이',H.max(),np.percentile(H,[50,80,95]))
gz,gx=np.gradient(H,320/n,520/n);N=np.dstack([-gx,np.ones_like(H),-gz]);N/=np.linalg.norm(N,axis=2,keepdims=True)
# 하늘이 보이는 정도(그늘)
def blur(a,s):
    f=np.fft.fft2(a);k=np.fft.fftfreq(n);return np.real(np.fft.ifft2(f*np.exp(-2*(np.pi*s)**2*(k[:,None]**2+k[None]**2))))
ao=np.clip(.75+(H-blur(H,7))*.05+(H-blur(H,20))*.02,.25,1);snow=np.clip((N[...,1]-.55)*3.4+np.log(W)*.06+(H/99-.3)*.5+band(1/9,31)*.10,0,1)
u=np.clip(H/200*65535,0,65535).astype('u2');Image.fromarray(np.dstack([u>>8,u&255,np.zeros_like(u)]).astype('u1')).save('assets/mount_h.png',optimize=True)
Image.fromarray((np.dstack([N[...,0]*.5+.5,N[...,2]*.5+.5,ao*.999,])*255).astype('u1')).save('assets/mount_n.webp',quality=90,method=5);Image.fromarray((snow*255).astype('u1')).save('assets/mount_s.webp',quality=85)
L=np.clip(N@np.array([-.5,.6,-.55]),0,1)*ao;c=(np.array([.3,.28,.27])*(1-snow[...,None])+snow[...,None]*np.array([.9,.94,1]))*(L[...,None]*.95+.15);Image.fromarray((np.clip(c,0,1)[::-1]**.6*255).astype('u1')).resize((1000,1000)).save('art/tmp/mount.jpg')
