import { defineComponent } from "vue";
import { providerConfig } from "./store";

const props = {
  columnAlign: {
    type: [Function, Object],
    default: "left",
  },
};
export default defineComponent({
  name: "KpTableConfigProvider",
  props,
  setup(p, { slots }) {
    providerConfig(p);
    return () => <>{slots.default()}</>;
  },
});
