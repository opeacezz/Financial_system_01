import { useRenderIcon } from "@kesplus/kesplus";
import { defineComponent } from "vue";
export default defineComponent(
  (props) => {
    return () => {
      const Icon = useRenderIcon(props.icon ?? "Edit");
      return (
        <el-icon>
          <Icon />
        </el-icon>
      );
    };
  },
  {
    props: ["icon"],
  }
);
