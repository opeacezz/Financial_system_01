import { useUserStore } from "@/store/modules/user";
import { defineComponent, h, toRefs } from "vue";
import { withInstall } from "element-plus/es/utils/vue/install.mjs";
import { ElInput } from "element-plus";

const _KCurrentUser = defineComponent({
  props: {
    modelValue: { type: String },
    userid: { type: String },
    realName: { type: String },
    username: { type: String },
    deptId: { type: String },
    deptName: { type: String }
  },
  setup(props, { emit }) {
    const userStore = useUserStore();
    const { modelValue, realName } = toRefs(props);

    if (!modelValue.value) {
      emit("onUpdate:modelValue", userStore.userid);
      emit("onUpdate:userid", userStore.userid);
      emit("onUpdate:username", userStore.username);
      emit("onUpdate:deptId", userStore.deptId);
      emit("onUpdate:deptName", userStore.deptName);
      emit("onUpdate:realName", userStore.realName);
    }

    return () => {
      return h(ElInput, {
        disabled: true,
        modelValue: realName.value ?? userStore.realName
      });
    };
  }
});

export const KCurrentUser = withInstall(_KCurrentUser);

export default KCurrentUser;
