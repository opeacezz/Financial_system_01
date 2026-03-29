//@ts-expect-error
import { request, useRoute } from "@kesplus/kesplus";

export function normalizeProps() {
  const {
    query: { params },
  } = useRoute();
  let { id, workflow, processId, formCode, readPretty, disabled } = JSON.parse(
    (params as unknown as string) || "{}"
  );

  if (!workflow) {
    workflow = {
      bizId: id,
      processId: processId,
      formCode: formCode,
    };
  }
  if (workflow.taskType !== undefined) {
    request.interceptors.request.use((cfg) => {
      cfg.headers["taskId"] = workflow.taskId || workflow.doneTaskId;
      cfg.headers["taskType"] = workflow.taskType;
      return cfg;
    });
  }
  return { workflow, formCode, readPretty, disabled };
}
