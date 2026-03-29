import { reactive } from "vue";
import { v4 } from 'uuid';

export const initialState = reactive({
  "appName": "商智云策第一版",
  "appCode": "Financial_system_01",
  "serverUrl": "http://localhost:54801",
  "appInfo": {
    "id": "3ba2d1e8f4414eacb850e95b3358a3e6",
    "layout": "1",
    "security": "http",
    "selectModule": ""
  },
  "supportVersion": {
    "createVersion": "v3.2.0",
    "maxVersion": "v3.2.0",
    "minVersion": "v3.2.0"
  }
});

async function requestConfig() {
  let serverConfig
  async function query (){
      if (!serverConfig) {
          serverConfig = await request.get(`/kesplus/app/config/${initialState.appCode}`,{ appPrefix:true })
      }
  }
  await query()
  return serverConfig
}

export const init = async () => {
	try {
		const res = await fetch(`${import.meta.env.BASE_URL}server.json?v=${v4()}`);
		const data = await res.json();
		Object.assign(initialState, {...data}, {...data.appInfo});
		const serverConfig = await requestConfig();
		Object.assign(initialState, { appVersion: "v3.1.5" }, serverConfig);
	} catch (error) {
		console.error("fetch server.json error, will use default server config: ", initialState);
	}
};

export const updateInitialState = (obj) => {
  Object.assign(initialState, obj);
};
