import { w as writable } from "./index2.js";
let nextId = 0;
function createToastStore() {
  const { subscribe, update } = writable([]);
  return {
    subscribe,
    show(message, type = "ok", duration = 4e3) {
      const id = nextId++;
      update((t) => [...t, { message, type, id }]);
      setTimeout(() => {
        update((t) => t.filter((x) => x.id !== id));
      }, duration);
    },
    ok(message) {
      this.show(message, "ok");
    },
    error(message) {
      this.show(message, "error", 6e3);
    }
  };
}
const toast = createToastStore();
export {
  toast as t
};
