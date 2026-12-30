"""Interpolação só nos dois movimentos lentos da embalagem. A descida da câmera e a saída da tampa são renderizadas pelo Blender."""
from pathlib import Path
from functools import lru_cache
import cv2,numpy as np,os
os.chdir(Path(__file__).resolve().parents[1]/'renders')
cv2.setNumThreads(2)
@lru_cache(maxsize=3)
def get(i):
 p=Path('giros/%03d.jpg'%i)
 if not p.exists():p=p.with_suffix('.png')
 a=cv2.imread(str(p))
 if i>=56:a=cv2.resize(a,(918,1632),interpolation=cv2.INTER_LANCZOS4)
 return a
def render(a,b,times):
 l=get(a);r=get(b)
 h,w=l.shape[:2]
 fl=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
 fl.setFinestScale(0);fl.setPatchSize(12);fl.setPatchStride(4)
 left=cv2.cvtColor(l,cv2.COLOR_BGR2GRAY);right=cv2.cvtColor(r,cv2.COLOR_BGR2GRAY)
 uv=fl.calc(left,right,None);vu=fl.calc(right,left,None)
 yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
 for i,t in times:
  A=cv2.remap(l,xx-uv[:,:,0]*t,yy-uv[:,:,1]*t,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
  B=cv2.remap(r,xx-vu[:,:,0]*(1-t),yy-vu[:,:,1]*(1-t),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
  cv2.imwrite('cenas/%03d.png'%i,cv2.addWeighted(A,1-t,B,t,0),[cv2.IMWRITE_PNG_COMPRESSION,2])
for f,k,n,step,count in [(0,0,72,4,8),(120,56,36,2,5)]:
 for j in range(count):
  pairs=[(i,(i-f)*count/n-j) for i in range(f,f+n) if j<=(i-f)*count/n<j+1]
  render(k+j*step,k+(j+1)*step,pairs)
