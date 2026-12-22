// Obstruct the third-person camera, not an NPC's renderer. Run.open keeps
// the clerk and shoppers solid. A player turning around should still see
// the same person even if the previous angle was over their shoulder.
function shoulder(n,x,z,y){
  if(!n||n.offstage||n.hidden||n.hp<=0)return false
  const head=n.seated||n.sitting?1.426:1.923-(n.crouch||0)*.438
  const height=y-(n.ground||0)-(n.y||0)
  if(height<.109||height>head)return false
  const occupied=n.phone||n.task?.kind==='read'||n.task?.kind==='pay'
  const reach=occupied?.487:.399
  return (x-n.x)**2+(z-n.z)**2<reach*reach
}
export function cameraCrowd(room,x,z,y){
  if(!y)return false
  if(shoulder(room.clerk,x,z,y))return true
  if(room.guards?.some(n=>shoulder(n,x,z,y)))return true
  if(room.responders?.some(n=>shoulder(n,x,z,y)))return true
  const moving=room.visitors
  if(moving)for(let i=0;i<moving.length;i++)if(shoulder(moving[i],x,z,y))return true
  const seated=room.waiting
  if(seated)for(let i=0;i<seated.length;i++)if(shoulder(seated[i],x,z,y))return true
  return false
}
