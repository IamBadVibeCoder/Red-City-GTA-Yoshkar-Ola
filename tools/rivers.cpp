// Three longitudinal strips for an autumn river bank. The base depth of the
// riprap and the component of water staining are baked into the colour.
#include <cstdio>
#include <cmath>
#include <algorithm>
#include <random>
constexpr int W=1536,H=512;
float table[1024][1024];
float sat(float v){return std::clamp(v,0.f,1.f);}
float smooth(float v){v=sat(v);return v*v*(3.f-2.f*v);}
float mix(float a,float b,float f){return a+(b-a)*f;}
float noise(float u,float v,int n){
 float x=u*n,y=v*n;
 int i=floorf(x),j=floorf(y);
 auto col=[&](int k){return mix(table[k&1023][i&(n-1)],table[k&1023][(i+1)&(n-1)],smooth(x-i));};
 return mix(col(j),col(j+1),smooth(y-j));
}
float fbm(float x,float y,int scale,int oct,float f){
 float v=0;
 for(int k=0;k<oct;k++){
   v+=f*noise(x,y,scale);
   scale*=2; f*=.695f;
 }
 return v;
}
float border(float x){return fabsf(x-roundf(x));}
int main(){
 std::mt19937 rnd{6431};
 std::uniform_real_distribution<float> d(-1,1);
 for(auto &line:table)for(float &v:line)v=d(rnd);
 printf("P6\n%d %d\n255\n",W,3*H);
 for(int j=0;j<3*H;j++)for(int i=0;i<W;i++){
   int k=j/H;
   float x=(i+.5f)/W,y=(j%H+.5f)/H,u=y*.413f+k*.731f;
   float broad=fbm(x,u,8,7,.872f),grain=fbm(x,u,128,4,.93f),grit=d(rnd);
   float runoff=fbm(x,u*.161f,64,5,.79f);
   float a=fbm(x,u,32,5,.83f);
   float level=y+.015f*a+.018f*broad+.006f*grain;
   float tide=smooth((level-.81f)*8);
   float algae=smooth((level-.903f)*36);
   float light=(1.f-.19f*level-.135f*tide-.385f*algae);
   float fleck=smooth((grain+grit*.53f-.95f)*4.3f);
   float pore=smooth((-grain-grit*.21f-1.11f)*6.f);
   float r,g,b;
   if(k==0){
     float soil=smooth(.82f*broad+.661f*a+1.93f*level-.861f+grain*.29f);
     float grass=fbm(x,u*.42f,256,3,1.f);
     float golden=smooth(broad+.33f*a+.45f);
     float v=27*grit+13*grain+22*a+16*grass+28*broad;
     g=mix(121,96,soil)+v;
     r=mix(95+27*golden,115,soil)+v*.91f;
     b=mix(52,82,soil)+v*.69f;
     light*=1+.34f*fleck-.37f*pore+.11f*runoff;
   }else if(k==1){
     float f=x*6+.0011f*a+.0017f*grit,l=y*2.013f+.0017f*grain;
     int panel=int(f)&7;
     float joint=std::min(border(f),border(l)*1.32f);
     float wear=std::max(0.f,-a-.39f)*std::max(0.f,grain+.46f);
     float seam=smooth((joint-.0032f-.008f*wear)*172);
     float bevel=smooth((joint-.005f)*172)*(1-smooth((joint-.01f)*93));
     float crack=border(x*13+noise(x,u,32)*.062f+.014f*grain+.0031f*grit);
     float fissure=.4f*(1-smooth(crack*146))*smooth(a*1.67f);
     float rust=smooth(runoff*1.74f-1.32f)*smooth((1-level)*1.75f);
     float q=182+12*broad+9*grain+17*grit+5*runoff+9*table[231+panel][int(l)]+27*bevel;
     r=q+1-22*rust;g=q-1-37*rust;b=q-6-44*rust;
     light*=.27f+.73f*seam;
     light*=1-.43f*pore-.23f*wear-fissure;
   }else{
     float q=195+19*grit+10*a+9*broad+12*grain+4*cosf(227*y+8*a);
     r=q+12;g=q-5;b=q-31;
     light*=1-.62f*pore-.22f*fleck-.21f*smooth((level-.661f)*6);
   }
   for(float p:{r,g,b})putchar(std::clamp((int)(p*light),0,255));
 }
}
