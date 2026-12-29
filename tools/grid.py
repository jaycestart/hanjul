# 찍은 사진을 한 장에 모은다. python tools/grid.py 나올파일 칸수 너비 사진...
import sys
from PIL import Image
out,n,w,*fs=sys.argv[1:];n=int(n);w=int(w);im=[Image.open(f) for f in fs];h=max(int(i.height*w/i.width) for i in im);g=Image.new('RGB',(n*w,-(-len(im)//n)*h))
for k,i in enumerate(im):g.paste(i.resize((w,int(i.height*w/i.width))),(k%n*w,k//n*h))
g.save(out,quality=88)
