// The same apartment gets the same household in both batches. Pack the
// schedule index into the unused integral part of u. No per-frame CPU
// edits to a street mesh and no extra pass over the windows.
export const localHour={value:12}
export function residenceSeed(building,edge,bay,floor){
  let h=(Math.imul(building,38197)^Math.imul(edge,15383)^Math.imul(bay,63347)^Math.imul(floor,39217))|0
  h=Math.imul(h^(h>>>16),0x45d9f3b)
  return 2+((h^(h>>>15))&255)
}

export function homeLights(shader,apartment=false){
  shader.uniforms.uLocalHour=localHour
  const head='varying vec3 rcHome;\n'
  shader.vertexShader=head+'uniform float uLocalHour;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    rcHome=vec3(0.);
    #ifdef USE_MAP
      float code=floor(uv.x);
      if(code>1.){
        vMapUv.x-=code;
        vec4 home=fract(vec4(.2857147,.381966,.091819,.61961)*code+vec4(.71,.27,.11,.719));
        float dinner=16.48+home.y*2.7;
        float bed=21.4+home.z*3.93;
        float early=5.1+home.w*2.;
        float hour=uLocalHour+(uLocalHour<3.?24.:0.);
        float evening=smoothstep(dinner,dinner+.086,hour)*(1.-smoothstep(bed,bed+.067,hour));
        float morning=smoothstep(early,early+.065,hour)*(1.-smoothstep(7.21,7.36+home.z,hour));
        float on=max(max(evening,morning),step(home.z,.085));
        float bulb=on*step(home.x,.481)*(.46+.62*home.w);
        vec3 hue=mix(vec3(1.,.51,.207),vec3(.69,.824,1.),smoothstep(.72,.93,home.z));
        rcHome=bulb*hue;
      }
    #endif`)
  const extra=apartment?`
       vec2 tile=fract(vMapUv*vec2(4.,8.));
       float local=1.-smoothstep(.415,.494,max(abs(tile.x-.5),abs(tile.y-.5)));
       vec3 cloth=diffuseColor.rgb;
       float curtain=smoothstep(.011,.161,cloth.r);
       float frame=1.-smoothstep(.49,.81,cloth.b);
       totalEmissiveRadiance+=cloth*.036+rcHome*local*frame*(.126+.21*curtain+cloth*.77);`:`
       vec2 tile=vec2(vMapUv.x,1.-vMapUv.y)*10.;
       float row=floor(tile.y);
       vec2 uvHome=abs(fract(tile)-.5);
       float pane=row<4. ? 1.-smoothstep(.409,.482,max(uvHome.x,uvHome.y)):
         1.-smoothstep(.199,.27,max(uvHome.x,uvHome.y*.86));
       vec3 cloth=diffuseColor.rgb;
       float frame=1.-smoothstep(.38,.77,cloth.b);
       totalEmissiveRadiance+=rcHome*pane*(.083+frame*(.197+cloth*.76));`
  shader.fragmentShader=head+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    #ifdef USE_MAP
      if(rcHome.r>.0001){
        ${extra}
      }
    #endif`)
}
