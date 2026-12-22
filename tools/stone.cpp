// Orthographic PBR atlas for two 6.4 m sections. The two halves of the output
// are diffuse granite and a packed normal XY + surface gloss mask.
#include <cstdio>
#include <cmath>
#include <algorithm>
#include <random>
constexpr int W=1536;
unsigned char row[W*2][3];
float values[1024][1024];
float sat(float v){return std::clamp(v,0.f,1.f);}
float smooth(float v){v=sat(v);return v*v*(3.f-2.f*v);}
float mix(float a,float b,float f){return a+(b-a)*f;}
float noise(float u,float v,int n){
 float x=u*n,y=v*n;
 int i=floorf(x),j=floorf(y);
 auto col=[&](int k){return mix(values[k&(n-1)][i&(n-1)],values[k&(n-1)][(i+1)&(n-1)],smooth(x-i));};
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
float len(float x){return fabsf(x-floorf(x)-.5f);}
int main(int argc,char** argv){
 const bool square=argc>1;
 std::mt19937 rng{532452};
 std::uniform_real_distribution<float> rand(-1,1);
 for(auto &line:values)for(float &v:line)v=rand(rng);
 printf("P6\n%d %d\n255\n",W*2,W);
 for(int j=0;j<W;j++){
   for(int i=0;i<W;i++){
     float u=(i+.5f)/W,v=(j+.5f)/W;
     float cloud=fbm(u,v,4,9,.73f);
     float vein=fbm(u,v,128,4,.68f);
     float grit=rand(rng);
     float edge=vein*.45f+grit*.31f;
     int rows=square?24:16,cols=square?12:16;
     float y=v*rows, x=u*cols+(square?(int(y)%2)*.5f:0.f);
     int m=int(x)%cols,n=int(y);
     float a=values[17+m][n],b=values[132+m][n];
     float dx=(.5f-len(x))*W/cols,dy=(.5f-len(y))*W/rows;
     float seam=fminf(dx,dy)+edge;
     float level=134.f+7.f*a+6.f*b+11.f*cloud+11.f*vein+9.f*grit;
     level*=.39f+.61f*smooth((seam-.25f)/1.8f);
     level+=9.f*(1.f-smooth(fabsf(seam-2.1f)))*(dx<dy?x-m<.5f?1:-1:y-n<.5f?1:-1);
     float ox=values[222+m][n]*.12f+.41f*vein+.21f*grit;
     float oy=values[251+m][n]*.12f+.44f*noise(u+.19f,v+.283f,512)+.29f*rand(rng);
     if(seam<2.34f) {
       if(dx<dy)ox+=(x-m<.5f?-.85f:.85f);else oy+=(y-n<.5f?.85f:-.85f);
     }
     auto rgb=[](int x,float r,float g,float b){
       row[x][0]=sat(r/255.f)*255;row[x][1]=sat(g/255.f)*255;row[x][2]=sat(b/255.f)*255;
     };
     bool ribbon=square&&(n<3||m<2);
     rgb(i,level*1.024f,level*(ribbon?.645f:.972f),level*(ribbon?.462f:.909f)-3.f*a);
     rgb(i+W,128+127*ox,128+127*oy,smooth((seam-.34f)/1.5f)*(144.f+54.f*cloud+32.f*vein+25.f*grit+24.f*a));
   }
   fwrite(row,sizeof(row),1,stdout);
 }
}
