import { merge } from 'lodash-es'
import zh_CN from "D:/计算机设计大赛/new/Financial_system_01/src/locales/zh-CN.js";
import en_US from "D:/计算机设计大赛/new/Financial_system_01/src/locales/en-US.js";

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