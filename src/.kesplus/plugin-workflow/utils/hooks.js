import { ElMessage } from "element-plus";
import { useRouter } from "@@/core/coreExports";
import kebabCase from "lodash-es/kebabCase";
import mitt from "mitt";
import { getCurrentScope, onScopeDispose } from "vue";
import { DialogManager } from "@@/plugin-layout/views/dialog/dialog-manager";

export const eventBus = new mitt();

/**
 *
 * @param {Function} fetchData
 */
export function useWorkflowWorkspace(fetchData) {
  const scope = getCurrentScope();
  scope.run(() => {
    eventBus.on("refresh", fetchData);
    onScopeDispose(() => {
      eventBus.off("refresh", fetchData);
    });
  });
  return () => {};
}
/**
 *
 * @param {Object} options
 * @param {(...args:any) => void} options.effect
 */
export function useWorkflow(options, isRobot = false) {
  const router = useRouter();
  async function handleClick(row) {
    if (!row.formVue) {
      ElMessage.warning("旧版本流程不支持待办");
      return;
    }
    const route = isRobot
      ? router.resolve(row.path?.split("?").join("/robot?"))
      : router.resolve(row.path);
    // const route = router.resolve(row.path);
    const {
      query: { process_id: processId, biz_id: bizId, task_id: taskId },
    } = route;
    const formVue =
      row.formVue
        .replace(".vue", "")
        .split("\\")
        .map((item) => kebabCase(item))
        .join("/") + `${isRobot ? "-robot" : ""}.vue`;

    DialogManager.openDialog({
      component: formVue,
      title: row.title,
      formCode: row.formType,
      mode: "window",
      whenRunEffect: "always",
      newWindow: isRobot,
      effect: async (...args) => {
        await options.effect(...args);
        eventBus.emit("refresh");
      },
      /**
       * WHEN kbp."process_status" = ''retracted'' THEN ''已撤销''
       * WHEN kbp."process_status" = ''rejected'' THEN ''已退回''
       * WHEN kbp."process_status" = ''rejected_jump_to'' THEN ''已退回''
       * 除了下面场景的都是禁用编辑的
       * @breakchange 添加这里会导致一部分代码用不了
       */
      disabled:
        row.pendingType !== 1 &&
        !["retracted", "rejected", "rejected_jump_to"].includes(
          row.processStatus
        ),
      bizId,
      props: {
        id: bizId,
      },
      workflow: {
        pendingId: row.id,
        processId,
        bizId,
        listId: row.id,
        taskType: row.taskType,
        taskId,
        taskOpId: row.taskOpId,
        pendingType: row.pendingType,
        doneTaskId: row.doneTaskId,
      },
    });
    return;
  }
  return {
    handleClick,
  };
}
