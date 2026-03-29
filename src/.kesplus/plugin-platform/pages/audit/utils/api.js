import { request as http } from "@kesplus/kesplus";

export function queryAuditConfig() {
  return http.get("/system/audit/config", { appPrefix: true });
}
export function editAuditConfig(params) {
  return http.post("/system/audit/config", params, {
    appPrefix: true,
  });
}
