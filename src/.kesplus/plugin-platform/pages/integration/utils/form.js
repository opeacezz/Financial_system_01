import { useSelect } from "@@/plugin-platform/utils/hooks";
import { schameListApi, packageListApi, functionListApi } from "./api";
export const useSchame = () => {
  return useSelect({
    fetch: schameListApi,
    default: [],
    immediate: true,
  });
};
export const usePackage = (form) => {
  return useSelect({
    fetch: () => packageListApi(form.schemaName, form.type),
    dependencies: [() => form.schemaName],
    default: [],
    immediate: true,
  });
};
export const useFunction = (form) => {
  return useSelect({
    fetch: () =>
      functionListApi({
        schemaName: form.schemaName,
        packageName: form.pkgName,
        configType: form.type,
      }),
    dependencies: [() => [form.schemaName, form.pkgName, form.type]],
    default: [],
    immediate: true,
  });
};
