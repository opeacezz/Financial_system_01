import { request as http } from "@kesplus/kesplus";

export function updatePass(params) {
  return http.put("/system/v2/user/pwd", params, { appPrefix: true });
}
export function asyncLDAP() {
  return http.get("/system/ldap/sync", {
    params: { type: 0 },
    appPrefix: true,
  });
}
// export function use
