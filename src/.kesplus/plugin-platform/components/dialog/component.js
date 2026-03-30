import { Comment, defineComponent, h } from "vue";
export default defineComponent({
  props: {
    is: { type: Object, default: Comment },
    // 故意不用，为了不传到子组件
    options: { type: Object, default: () => {} },
  },
  async setup(props, { attrs, slots }) {
    await Promise.resolve();
    return () => h(props.is, { ...attrs }, slots);
  },
});
