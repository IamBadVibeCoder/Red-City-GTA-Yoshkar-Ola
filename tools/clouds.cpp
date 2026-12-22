// Bake hemispherical cloud optical depth and scattering. Unit scale: base=1 km.
// g++ -O3 -ffast-math -fopenmp tools/clouds.cpp -o /tmp/clouds
// OMP_NUM_THREADS=6 /tmp/clouds | ffmpeg -y -i - -quality 96 public/october.webp
#include <cstdio>
#include <algorithm>
#include <cmath>
#include <random>
constexpr int W=4096, H=1024, N=128, M=N-1;
unsigned char out[H][W][3];
float field[N*N*N];
inline float l(float a,float b,float t){return a+t*(b-a);}
inline float sm(float t){return t*t*(3-2*t);}
inline float sat(float t){return std::clamp(t,0.f,1.f);}
inline float layer(int i,int j,int k,float t,float u){
 const float *f=field+((k&M)<<14);
 auto line=[&](int row){
   const float *r=f+((row&M)<<7);
   return l(r[i&M],r[(i+1)&M],t);
 };
 return l(line(j),line(j+1),u);
}
inline float noise(float x,float y,float z){
 int i=floorf(x),j=floorf(y),k=floorf(z);
 float t=sm(x-i),u=sm(y-j),v=sm(z-k);
 return l(layer(i,j,k,t,u),layer(i,j,k+1,t,u),v);
}
inline float density(float x,float y,float z,int k){
 float f=0,amp=.68f;
 float u=x*2.85f,v=y*2.26f,w=z*3.15f;
 for(int i=0;i<k;i++) {
   f+=amp*noise(u,v,w);
   float p=(-1.639f*u+1.238f*v)+4.465f;
   v=1.238f*u+1.639f*v+9.273f;
   u=p; w=w*2.013f+1.69f;
   amp*=.601f;
 }
 return sat(.54f-fabsf(z-1.42f)*1.45f+f);
}
int main(){
 std::mt19937 rng{11229};
 for(float &v:field)v=std::uniform_real_distribution<float>(-1,1)(rng);
 #pragma omp parallel for schedule(dynamic)
 for(int y=0;y<H;y++){
   float alt=(H-y-.5f)*1.570796327f/H;
   for(int x=0;x<W;x++){
     float az=6.283185307f*(x+.5f)/W;
     float dx=sinf(az)*cosf(alt), dy=cosf(az)*cosf(alt),dz=sinf(alt);
     float scale=1.f/(dz+.056f);
     float tr=1.f, light=0,scatter=0, depth=0;
     int count=44+int(35*scale);
     float stride=1.06f/count;
     for(int i=0;i<count && tr>.001f;i++){
       float h=.89f+stride*(i+.5f),u=dx*h*scale,v=dy*h*scale;
       float d=density(u,v,h,7);
       if(d<.003f)continue;
       float extinction=1-expf(-d*stride*(8+scale*1.58f));
       float shade=density(u-.018f,v+.089f,h+.065f,5)*1.12f+
                   density(u-.07f,v+.269f,h+.157f,4)*1.3f+
                   density(u-.134f,v+.62f,h+.315f,3)*.84f;
       light+=tr*extinction*expf(-shade);
       scatter+=tr*extinction*sat((h-.9f)*1.2f);
       depth+=stride*d;tr*=1-extinction;
     }
     out[y][x][0]=255*sat(light*1.66f+.18f*scatter);
     out[y][x][1]=255*sqrtf(tr);
     out[y][x][2]=255*sat(depth*1.44f);
   }
 }
 printf("P6\n%d %d\n255\n",W,H);
 fwrite(out,sizeof(out),1,stdout);
}
