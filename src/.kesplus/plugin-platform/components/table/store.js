import { reactive } from "vue";
const createConfigStore = (props) => {
  const cfg = reactive(props || { columnAlign: "center" });
  return {
    providerConfig: (config) => {
      Object.assign(cfg, config);
    },
    injectConfig: () => {
      return cfg;
    },
  };
};
const { providerConfig, injectConfig } = createConfigStore();
export { providerConfig, injectConfig };
