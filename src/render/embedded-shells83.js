// The tenant outline inside Essen and the address outline over the two
// existing wings of Voinov 22 do not have walls or roofs of their own.
// Match the surveyed records only. Leave their map and collision data alone.
export function embeddedShell(b){
  if(b.id===29039)return b.name==='СИН'&&b.addr==='улица Кирова, 6'&&
    b.p.length===8&&b.p[0]===2489.2&&b.p[1]===626.7&&!b.doors.length&&!b.porches.length
  if(b.id===28871)return b.addr==='улица Воинов-Интернационалистов, 22'&&
    b.p.length===18&&b.p[0]===2457.3&&b.p[1]===-27.1&&!b.doors.length&&!b.porches.length
  // The office at Komsomolskaya 85 occupies the ground floor of 29883.
  // Keep the full-height exterior, both residential porches and door 1360.
  return b.id===10604&&b.name==='Следственный комитет'&&b.p.length===12&&
    b.p[0]===587.7&&b.p[1]===-1200.3&&b.doors.length===1&&b.doors[0].id===1360&&!b.porches.length
}
