import coaches from './city-bus.json' with {type:'json'}
import shuttles from './shuttle.json' with {type:'json'}

// Geometry is only imported by the renderer. The traffic simulation
// can reconstruct the exact dimensions from the saved model and number.
export default {...coaches,...shuttles}
