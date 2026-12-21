// Runs the city off the main thread. Build: npm run build (see _src/README.md)
import { buildCity } from "./city-world.js";
import { rig } from "./flight-rig.js";
let world, canvas, pins, last = "";
self.onmessage = ({ data }) => {
  const { op, args } = data;
  if (op === "init") {
    canvas = data.canvas;
    Object.assign(canvas, data.size);
    pins = data.tour ? [] : Array.from({ length: 5 }, () => ({ style: {} }));
    canvas.addEventListener("webglcontextlost", () => postMessage({ lost: true }));
    world = buildCity(canvas, pins, data.tour ? rig : null);
    world.frame(performance.now());
    postMessage({ ready: true });
  } else if (op === "resize") {
    Object.assign(canvas, data.size);
    world.resize();
  } else if (op === "pick") postMessage({ hit: world.pick(...args) });
  else if (op === "frame") {
    data.route && world.route(...data.route);
    const moving = world.frame(performance.now()), now = JSON.stringify(pins);
    postMessage({ moving, pins: last === now ? null : pins });
    last = now;
  } else world[op](...args);
};
