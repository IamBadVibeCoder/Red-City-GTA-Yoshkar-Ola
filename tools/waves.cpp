// Periodic two-dimensional wind spectrum used by the river shader.
// R,G encode the derivatives, B encodes the shorter breaking crests.
#include <cstdio>
#include <cmath>
#include <random>
#include <algorithm>
const int N=512;
constexpr float tau=6.28318530718f;
struct Cell {float dx,dz,ridge;};
Cell grid[N*N];
unsigned char pack(float f) {return std::clamp(int(127.5f+f*128.f),0,255);}
int main() {
  std::mt19937 gen(1577);
  std::normal_distribution<float> normal;
  for(int j=0;j<320;j++){
    float theta=.31f+.46f*normal(gen);
    float scale=std::exp2(1.f+6.46f*(j+.5f)/320);
    float i=roundf(sinf(theta)*scale),k=roundf(cosf(theta)*scale);
    float a=std::pow(scale/16.f,-.19f)*.034f;
    float phase=tau*normal(gen),d=i*tau/N;
    float c=cosf(d),s=sinf(d);
    for(int y=0;y<N;y++){
      float t=phase+k*tau*y/N,u=cosf(t),v=sinf(t);
      for(int x=0;x<N;x++){
        auto &q=grid[(N-1-y)*N+x];
        q.dx+=a*i/scale*u; q.dz+=a*k/scale*u;
        q.ridge+=a*v*std::min(scale/20.f,1.f);
        float b=u*c-v*s;
        v=v*c+u*s;u=b;
      }
    }
  }
  printf("P6\n%d %d\n255\n",N,N);
  for(Cell &q:grid){
    putchar(pack(q.dx*1.6f));putchar(pack(q.dz*.9f));putchar(pack(q.ridge*1.32f));
  }
}
