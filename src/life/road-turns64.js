// Applied on top of the original traffic audit. Values are metres, and
// negative segment numbers reverse the OSM direction. These driveways
// cannot take the default corner with a full-length delivery van.
export const clearance64={
  // The garage aisle runs between corners of two buildings at Kyrli 22.
  offsets:{50953:.08,'-50953':.177,50954:.153,'-50954':.162,'-50955':.326,
    '-89092':.27,'-15399':.394,89091:.45,32535:-.48,'-28977':-.2,40217:.9,
    '-32398':-.2,'-32401':-.85,32405:-.2,'-32407':-.2,
    // At Mira and Pavlika Morozova the wall is on the extension past
    // the junction. Both straight lanes fit between the actual nodes.
    30887:1.125,42040:1.125,
    // Between the garages at Kirova and Zemnukhova keep clear of
    // garage 1412 on entry and leave room for the right turn out.
    32412:1.01,'-32412':1.125,32576:.90,
    // Keep clearance to both corners of the service road at Solovyova 46–50.
    45424:.10,45425:.266,'-45425':.94},
  turns:{
    50953:{50954:3.73},50954:{50953:3.73},50955:{50954:3.98},
    // The turns off the garage aisles at Malinovaya and Danilova.
    20037:{15399:4.1},89090:{89091:3.26},
    // Garage alleys between Kirova and Mira.
    32409:{32399:2.4},32401:{32406:2.4,32411:2.4},32406:{32401:2.4},32405:{32574:2.4},
    92002:{92001:2.4},44039:{44037:2.4},44034:{44035:2.4},44035:{44036:2.4},
    24685:{24658:3.3}, // Ленинский, 32
    32424:{32423:2.4},32436:{32426:3.3},
    32402:{32576:3.4},32411:{32412:2.55},32412:{32576:2.2},
    63237:{42040:3.1}, // Approach to the garage court at Pavlika Morozova.
    32535:{32536:2.4},32536:{32535:2.4},
    27313:{10658:2.4},31546:{31563:2.4}
  }
}
