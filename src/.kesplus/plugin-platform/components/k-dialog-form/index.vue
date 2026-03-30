<script lang="jsx">
import {
  defineComponent,
  inject,
  Teleport,
  renderSlot,
  withMemo,
  provide,
  onMounted,
} from "vue";
import { useDialogFormContext } from "../../utils/hooks";
import { ElSpace, ElText } from "element-plus";
import dayjs from "dayjs";

export default defineComponent(
  (props, { attrs, slots, emit }) => {
    const { headerId, version } = inject(Symbol.for("k-dialog-context"), {
      headerId: "",
    });
    const noFooter = inject("show-footer", false);
    provide("show-footer", true);
    const { dataLoading, form } = useDialogFormContext();
    const { toggleWorkflow } = inject(
      Symbol.for("k-window-workflow-provier"),
      {},
    );
    const containerRef = ref();
    onMounted(() => {
      toggleWorkflow?.(true);
    });
    const footerShow = ref(true);

    function footerWatcher() {
      nextTick(() => {
        const ob = new IntersectionObserver(([{ isIntersecting }]) => {
          footerShow.value = isIntersecting;
        });
        ob.observe(containerRef.value);
      });
    }
    const footerContent = () => {
      return (
        <ElSpace size={32}>
          <div>
            <ElText>修改人：</ElText>
            <ElText>{form.updateByName || "--"}</ElText>
          </div>
          <div>
            <ElText>修改时间：</ElText>
            <ElText>
              {form.updateTime
                ? dayjs(form.updateTime).format("YYYY-MM-DD HH:mm:ss")
                : "--"}
            </ElText>
          </div>
        </ElSpace>
      );
    };

    const footerRender = () => {
      if (!form.id || !version) {
        return null;
      }
      if (!unref(footerShow) && noFooter) {
        return null;
      }
      if (noFooter) {
        return (
          <Teleport to=".kp-dialog-form-footer">{footerContent()}</Teleport>
        );
      }
      return footerContent();
    };
    return (ctx, _cache) => {
      if (dataLoading.value) {
        return (
          <el-skeleton
            count={2}
            style="width: 100%"
            v-slots={{
              template: () => {
                return (
                  <>
                    <el-skeleton-item variant="p" class="m-b-12px" />
                    <el-skeleton-item variant="p" class="m-b-12px" />
                    <el-skeleton-item
                      variant="p"
                      class="m-b-12px"
                      style="width: 50%"
                    />
                    <el-skeleton-item
                      variant="image"
                      style="width: 100%; height: 350px"
                    />
                  </>
                );
              },
            }}
          ></el-skeleton>
        );
      }
      footerWatcher();
      props.ready?.();
      return (
        <div
          ref={(el) => {
            containerRef.value = el;
          }}
        >
          {slots?.header
            ? withMemo(
                [headerId],
                () => (
                  <Teleport to={`#${headerId}`}>
                    {renderSlot(slots, "header")}
                  </Teleport>
                ),
                _cache,
                0,
              )
            : null}
          {renderSlot(slots, "default")}
          {noFooter ? (
            footerRender()
          ) : (
            <div class="w-full flex justify-end m-t-18px">
              <div class="kp-dialog-form-footer">{footerRender()}</div>
            </div>
          )}
        </div>
      );
    };
  },
  {
    name: "KDialogForm",
    props: {
      readPretty: { type: Boolean },
      printable: { type: Boolean, default: false },
      formCode: { type: String, default: void 0 },
      moduleCode: { type: String, required: false, default: "" },
      notUse: { type: Boolean, default: false },
      logs: { type: Boolean, required: false, default: false },
      printConfig: { type: Object, default: () => ({}) },
      title: { type: String, default: "" },
      ready: { type: Function, default: () => void 0 },
    },
    slots: {
      default: "",
      header: () => "",
      log: "",
    },
  },
);
</script>
<style>
.el-skeleton__paragraph {
  --el-skeleton-color: var(--el-color-info-light-5);
}
</style>
