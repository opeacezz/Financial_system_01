import { merge } from 'lodash-es'
import zh_CN from "C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/locales/zh-CN.js";
import en_US from "C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/locales/en-US.js";

export default [
{
    locale: "zh-CN",
    message: merge({}, zh_CN) 
},
{
    locale: "en-US",
    message: merge({}, en_US) 
},
];