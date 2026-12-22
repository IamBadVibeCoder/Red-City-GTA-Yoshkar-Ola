// Seamless 12.8 m patch. Encoded slopes and depth of standing water.
// Old patches, cold joints and aggregate are part of the displacement,
// independent of the scanned direction of each road.
#include <cstdio>
#include <cmath>
#include <algorithm>
#include <random>
constexpr int n=1024,mask=n-1;
float lattice[n][n],relief[n][n],low[n][n];
float mix(float a,float b,float t){return a+(b-a)*t;}
float limit(float a){return std::clamp(a,0.f,1.f);}
float ease(float a){a=limit(a);return a*a*(3-2*a);}
float noise(float x,float y,int tiles){
  const int ix=floorf(x*=tiles),iy=floorf(y*=tiles);
  const int m=tiles-1;
  float u=ease(x-ix),v=ease(y-iy);
  auto line=[&](int j){return mix(lattice[j&m][ix&m],lattice[j&m][(ix+1)&m],u);};
  return mix(line(iy),line(iy+1),v);
}
int main(){
  std::mt19937 gen(7312);
  for(auto& row:lattice)for(auto &a:row)a=(gen()&65535)/32768.f-1.f;
  for(int j=0;j<n;j++)for(int i=0;i<n;i++){
    const float x=float(i)/n,y=float(j)/n;
    float ripple=noise(x,y,128)*.51+noise(x,y,256)*.36+noise(x,y,512)*.22;
    float grit=lattice[j][i]*.55+ripple*.62;
    float u=x+noise(x,y,8)*.026+noise(y,x,64)*.003+ripple*.002;
    float v=y+noise(y,x,8)*.019+noise(x,y,32)*.006+ripple*.002;
    float scar=1-ease((fabsf(noise(u+.16,v,8)+noise(v,u,32)*.054+grit*.018)-.004)*34);
    scar*=ease((noise(y+.42,x,8)-.05)*2.1);
    float wear=noise(u,v,32)*.29+noise(x,y,64)*.12+ripple*.095;
    float warped=noise(u,v,8)*.69+noise(v,u,16)*.34+wear;
    float dip=noise(y+.17,x+.35,4)*.35+warped*.83+grit*.079;
    low[j][i]=mix(.17f+.78f*limit(.47f+dip*.59f),.021f,scar);
    relief[j][i]=dip*1.72+noise(x,y,32)*.37+ripple*.141+grit*.18-scar*.56;
  }
  printf("P6\n%d %d\n255\n",n,n);
  auto byte=[](float v){putchar(int(limit(v)*255+.5f));};
  for(int j=0;j<n;j++)for(int i=0;i<n;i++){
    byte(.5+(relief[j][(i-1)&mask]-relief[j][(i+1)&mask])*.63);
    byte(.5+(relief[(j-1)&mask][i]-relief[(j+1)&mask][i])*.63);
    byte(low[j][i]);
  }
}
