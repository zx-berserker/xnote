import { g_tradingDataMap, g_tradingMap,g_currentUser, g_limitData, g_localDataInitCondiction, g_basisData, g_ratioUpDownData, g_favorMap, g_holdMap } from "@/stores/globle";
import { Trading, type TradingData, getTradingData } from "./util.data.trading";
import { g_tipMap, Tip } from "./util.data.tip";
import api, { getDBApiResData } from "@/api/http.api";
import { ConditionVariable, getTradingKey, MultiConditionVariable } from "./util.lib";
import { defaultLocalDataQueryLimit, testMode } from "@/stores/config";
import { testTipList, testTradingDataList } from "@/test/test.data";
import type { LocalQuery } from "@/api/type";
import { Favor, Hold, type IFavorHold } from "./util.data.favor.hold";

const tipMapInitCondition = new ConditionVariable();
const favorInitCondition = new ConditionVariable();
const holdInitCondition = new ConditionVariable();
const multiContidion = new MultiConditionVariable([tipMapInitCondition, favorInitCondition, holdInitCondition]);
const favorHoldList:IFavorHold[] = [];


export function dataInit() {
  g_currentUser.value = 1;
  if(testMode) {

  }

  tipMapInit();
  tradingMapInit();
  localDataInit();
  favorDataInit();
  holdDataInit();
}


async function tradingMapInit() {
  await multiContidion.wait();
  for(const tip of g_tipMap.values()) {
    const loopCondition = new ConditionVariable()
    const tradingKey = tip.tradingKey;
    if (g_tradingMap.has(tradingKey)) {
      loopCondition.set();
    }
    else {
      getTradingData((data:TradingData)=>{
        const trading = new Trading(tradingKey, data);
        g_tradingMap.set(tradingKey,trading);
        loopCondition.set()
      },tip.tradingDataId);
    }
    await loopCondition.wait();
  }
  for(const item of favorHoldList) {
    const loopCondition = new ConditionVariable()
    const tradingKey = getTradingKey(item.tradingDataId);
    if(g_tradingMap.has(tradingKey)){
      loopCondition.set();
    }
    else {
      getTradingData((data:TradingData)=>{
        const trading = new Trading(tradingKey, data);
        trading.setIsWatch(true)
        g_tradingMap.set(tradingKey,trading);
        loopCondition.set()
      },item.tradingDataId);
    }
    await loopCondition.wait();
  }

}

function tipMapInit() {
  const apiData = api.getTipList({userId:g_currentUser.value})
  apiData.then((res:any) => {
    const dataList = getDBApiResData(res);
    if(testMode) {
      console.log("tipMapInit()");
      console.log(dataList);
    }
    for(const item of dataList) {
      const tip = new Tip(item,true);
      g_tipMap.set(tip.tipId,tip);
    }
    tipMapInitCondition.set()
  }).catch(err => {
    console.log("tipListInit() api error: " + err);
  });

}


type SearchTradingData = (dataList:TradingData[]) => void;
export function searchTradingData(fn:SearchTradingData, searchStr:string) {
  for(const data of g_tradingDataMap.values()) {
    if(data.code == searchStr || data.name == searchStr) {
      if(testMode) {
        console.log("searchTradingData: ")
        console.log(data);
      }
      fn([data]);
      return;
    }
  }
  const apiData = api.getProductList({name:searchStr,code:searchStr});
  apiData.then((res:any) => {
    if(testMode) {
      console.log(res);
    }
    const tradingDataList = [];
    const resDataList = getDBApiResData(res);
    for(const resData of resDataList) {
      tradingDataList.push({
        type: resData.type,
        id: resData.id,
        name: resData.name,
        code: resData.code,
        exchange: resData.exchange,
      });
    }
    fn(tradingDataList);
  }).catch(err => {
    console.log("searchTradingData api error: " + err);
  });
}


function localDataInit() {
  const limit = defaultLocalDataQueryLimit;
  const queryData:LocalQuery = {
    userId:g_currentUser.value,
    limit:limit,
  }
  const limitContion = new ConditionVariable()
  const basisContion = new ConditionVariable()
  const ratioUpDownContion = new ConditionVariable()
  const apiLimitData = api.getLimitList(queryData);
  const apiBasisData =api.getBasisList(queryData);
  const apiRatioUpDownData = api.getRatioUpDown(queryData)
  async function ready() {
    await limitContion.wait();
    await basisContion.wait();
    await ratioUpDownContion.wait();
    g_localDataInitCondiction.value.set()
  }

  apiLimitData.then((res:any) => {
    g_limitData.value = getDBApiResData(res)
    limitContion.set();

  }).catch(err => {
    console.log("localDataInit() getLimitList api error: " + err);
  });

  apiBasisData.then((res:any) => {
    g_basisData.value = getDBApiResData(res)
    basisContion.set();

  }).catch(err => {
    console.log("localDataInit() getLimitList api error: " + err);
  });

  apiRatioUpDownData.then((res:any) => {
    g_ratioUpDownData.value = getDBApiResData(res)
    ratioUpDownContion.set();

  }).catch(err => {
    console.log("localDataInit() getLimitList api error: " + err);
  });

  ready();
}

function favorDataInit() {
  const apiData = api.getFavorList({userId:g_currentUser.value});
  apiData.then((res:any) => {
    const dataList:IFavorHold[] = getDBApiResData(res);
    if(testMode) {
      console.log("favorDataInit()");
      console.log(dataList);
    }
    for(const item of dataList) {
      const favor = new Favor(item);
      g_favorMap.set(favor.tradingKey, favor);
    }
    favorHoldList.push(...dataList);
    favorInitCondition.set();

  }).catch(err => {
    console.log("favorDataInit() api error: " + err);
  });

}

function holdDataInit() {
  const apiData = api.getHoldList({userId:g_currentUser.value});
  apiData.then((res:any) => {
    const dataList:IFavorHold[] = getDBApiResData(res);
    if(testMode) {
      console.log("favorDataInit()");
      console.log(dataList);
    }
    for(const item of dataList) {
      const hold = new Hold(item);
      g_holdMap.set(hold.tradingKey, hold);
    }
    favorHoldList.push(...dataList);
    holdInitCondition.set();

  }).catch(err => {
    console.log("favorDataInit() api error: " + err);
  });

}
