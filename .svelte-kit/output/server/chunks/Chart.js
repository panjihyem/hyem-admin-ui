import { a as attr_class, l as clsx } from "./index.js";
import { o as onDestroy } from "./index-server.js";
import "chart.js/auto";
function Chart_1($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { type = "line", data = {}, options = {}, class: cls = "" } = $$props;
    let chart = null;
    onDestroy(() => chart?.destroy());
    $$renderer2.push(`<canvas${attr_class(clsx(cls))}></canvas>`);
  });
}
export {
  Chart_1 as C
};
