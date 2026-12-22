// Kick off image decoding while the city JSON and rendering code download.
export const workshopUrl='./town-workshop.webp'
export let workshopImage=null
export async function preloadWorkshop(){
  const image=new Image()
  image.src=workshopUrl
  await image.decode()
  workshopImage=image
}
