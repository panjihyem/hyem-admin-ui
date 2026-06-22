import { h as bind_props } from "./index.js";
import { o as onDestroy } from "./index-server.js";
function CytoscapeGraph($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { nodes = [], edges = [], onNodeClick } = $$props;
    let cy = null;
    onDestroy(() => cy?.destroy());
    function fitView() {
    }
    function runLayout(name) {
    }
    function centerOnNode(nodeId) {
    }
    $$renderer2.push(`<div class="w-full h-full surface-primary rounded-xl overflow-hidden"></div>`);
    bind_props($$props, { fitView, runLayout, centerOnNode });
  });
}
export {
  CytoscapeGraph as default
};
