import { ConditionVariable } from "./util.lib";
import { g_currentUser, g_isWeekands } from "@/stores/globle";
import api from "@/api/http.api"
import { shallowReactive } from "vue";
import { g_isUseInternet } from "@/stores/globle";
import { testMode } from "@/stores/config";
const timezone = "Asia/Shanghai"


// 分钟（0-59）
// 小时（0-23）
// 日期（1-31）
// 月份（1-12 或 JAN-DEC）
// 星期几（1-7 或 SUN-SAT，其中1代表星期日）
// *：任意值
// ,：值列表（5,10,15）
// -：范围（1-5）
// /：步长（*/5）
export const g_cronTaskMap = shallowReactive<Map<string, CronTask>>(new Map<string, CronTask>());


export interface ICronTask {
  call:() => void;
  errCall?: (err:any) => void;
  expression: string;
  scheduled?: boolean;
  nameKey: string;
  runOnInit: boolean;
}

export class CronTask {

  call:() => void;
  errCall: (err:any) => void;
  expression: string;
  nameKey: string;
  runOnInit = true;

  constructor(nameKey:string, expression:string = "* * * * *", call:() => void, runOnInit = true,  errCall: (err:any) => void = (err)=>null) {
    this.nameKey = `${g_currentUser.value}_${nameKey}`;
    this.runOnInit = runOnInit;
    this.expression = expression;
    this.call = call
    this.errCall = errCall
    const apiData = api.addEventCronTask({nameKey:this.nameKey, expression, runOnInit, userId:g_currentUser.value})
    apiData.then((res)=>{
      g_cronTaskMap.set(this.nameKey, this);
    }).catch(err=>{
      console.log("CronTask init error: ", err)
    });
  }

  async main() {
    const condition = new ConditionVariable();
    try {
      this.call();
      condition.set();
    }
    catch (err) {
      this.errCall(err);
      condition.set();
    }
    await condition.wait();
  }

  delete() {
    if(g_cronTaskMap.has(this.nameKey)) {
      const apiData = api.deleteEventCronTask({nameKey:this.nameKey, userId:g_currentUser.value})
      apiData.then((res)=>{
        g_cronTaskMap.delete(this.nameKey);
      }).catch(err=>{
        console.log("CronTask delete error: ", err)
      });
    }
    else {
      console.error(`CronTask start nameKey:${this.nameKey} invalid!`);
    }
  }

  stop() {
    if(g_cronTaskMap.has(this.nameKey)){
      const apiData = api.stopEventCronTask({nameKey:this.nameKey, userId:g_currentUser.value})
      apiData.then((res)=>{
        //TODO

      }).catch(err=>{
        console.log("CronTask stop error: ", err)
      });
    }
    else {
      console.error(`CronTask stop nameKey:${this.nameKey} invalid!`);
    }
  }

  start() {
    if(g_cronTaskMap.has(this.nameKey)) {
      const apiData = api.startEventCronTask({nameKey:this.nameKey, userId:g_currentUser.value})
      apiData.then((res)=>{
        //TODO

      }).catch(err=>{
        console.log("CronTask start error: ", err)
      });

    }
    else {
      console.error(`CronTask start nameKey:${this.nameKey} invalid!`);
    }
  }
}

export function commonCronTaskInit() {
  const date = new Date();
  const hour = date.getHours()
  const minute = date.getMinutes()
  if((hour==9 && minute >=25) || hour > 9) {
    g_isUseInternet.value = true;
  }
  const useInternetCornTask = new CronTask("Use_Internet", "25 9 * * 1-5", () =>{
    g_isUseInternet.value = true;
  })
  const isWeekandsCornTask = new CronTask("Is_Weekands", "* * * * 0,6", () =>{
    g_isUseInternet.value = false;
    g_isWeekands.value = true
  })
  if(testMode) {
    const testCornTask = new CronTask("testCornTask", "*/1 * * * *", () =>{
      console.log("testCornTask");
      g_isUseInternet.value = !g_isUseInternet.value;
    })
  }

}


export function commonCronTaskRelease() {
  if(testMode || true) {
    console.log("commonCronTaskRelease")
  }
  for(const task of g_cronTaskMap.values()) {
    task.delete();
  }
}
