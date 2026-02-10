import { quoteIndexLength, testMode } from "@/stores/config";
import api, { getDBApiResData } from "@/api/http.api";
import { ConditionVariable, getTradingKey } from "./util.lib";
import { tradingWatchTime } from "@/stores/config";
import { g_tipMap, Tip, TipType } from "./util.data.tip";
import { computed, ref } from "vue";
import { g_isUseInternet, g_tradingDataMap } from "@/stores/globle";


export enum QuoteType {
  Daily = 1,
  Weekly = 2,
  Monthly = 3,
  Hourly = 4,
}

export interface IQuote {
  time: string,
  close:number,
  open:number,
  high:number,
  low:number,
  volume:number,
  turn:number,
  amount:number,
  pct_chg:number,
  hold:number,
}

export enum TradingDataType {
  Stock = 1,
  Index = 2,
  fund = 3,
  Futures = 4,
}

export interface TradingData {
  type: TradingDataType,
  code: string,
  name: string,
  id: number,
  exchange: string,
}

export function isTradingData(obj: any): obj is TradingData {
  return obj.type !== undefined && obj.code !== undefined && obj.name !== undefined && obj.id !== undefined && obj.exchange !== undefined;
}

type GetTradingDataCallBack = (data: TradingData) => void;
export function getTradingData(fn:GetTradingDataCallBack, id:number) {
  if(testMode) {
    console.log("getTradingData id:"+id);
  }
  const tradingKey = getTradingKey(id);
  if(g_tradingDataMap.has(tradingKey)){
    const tradingData = g_tradingDataMap.get(tradingKey)!;
    fn(tradingData);
    return;
  }
  const param = {id};
  const apiData = api.getProductList(param);

  apiData.then((res:any) => {
    if(testMode) {
      console.log("getTradingData api");
      console.log(res);
    }
    const resData:any[] = getDBApiResData(res);
    if(resData.length != 1){
      throw new TypeError("getTradingData resData invalid!");
    }
    const data = {
      type: resData[0].type,
      id: resData[0].id,
      name: resData[0].name,
      code: resData[0].code,
      exchange: resData[0].exchange,
    }
    const tradingKey = getTradingKey(data.id);
    g_tradingDataMap.set(tradingKey, data)
    fn(data);
  }).catch(err => {
    console.log("getTradingData api error: " + err);
  });

}

type GetQuoteCallBack = (data:Array<IQuote>) => void;

export class Trading {
  quoteSeries: [][] = [];
  // quoteSeries: Array<Array<IQuote>> = new Array<Array<IQuote>>();
  tradingData:TradingData;
  isWatch: boolean = false;
  watchData = ref();
  initCondition;
  isWatchDoing = false;
  dataCondition;
  intervalID;
  tradingKey: string;
  tipMap = computed(() => {
    const dataMap = new Map<string, Tip>();
    for(const value of g_tipMap.values()) {
      if(value.tradingKey === this.tradingKey) {
        dataMap.set(value.tipId, value);
      }
    }
    return dataMap;
  })
  tipCount = computed(()=>this.tipMap.value.size);
  tipAlert = computed(() => {
    let count = 0;
    for(const tip of this.tipMap.value.values()) {
      if(tip.isAlert.value) {
        count ++;
      }
    }
    return count;
  });
  isTipWatch = computed(() =>this.tipCount.value > 0);
  watchInvalid = false

  constructor(tradingKey:string, tradingData?:TradingData) {
    this.initCondition = new ConditionVariable();
    this.dataCondition = new ConditionVariable();
    this.tradingKey = tradingKey;
    for (const key in QuoteType) {
      // this.quoteSeries.push(new Array<IQuote>());
      this.quoteSeries.push([]);
      this.quoteSeries.push([]);
    }
    if(tradingData != undefined) {
      this.tradingData = tradingData;
      this.initCondition.set();
    }
    else {
      this.tradingData = {
        id: -1,
        code: "",
        name: "",
        type: TradingDataType.Stock,
        exchange: "",
      }
    }

    const  initQuoteSeries = async () => {
      await this.initCondition.wait();
      for (const key in QuoteType) {

        if (isNaN(Number(key))) {
          continue;
        }
        let apiData;
        const param = {
          productId: this.tradingData.id,
          limit: quoteIndexLength,
        }
        const type = Number(key);
        if (type  == QuoteType.Daily) {
          apiData  = api.getQuoteDailyList(param);
        }
        else if ( type == QuoteType.Weekly) {
          apiData = api.getQuoteWeeklyList(param);
        }
        else {
          apiData = api.getQuoteMonthlyList(param);
        }
        await apiData.then((res:any) => {
          const data = getDBApiResData(res)
          this.quoteSeries[type] = data.reverse();

        }).catch(err => {
          console.log("Trading.getQuote() api error: " + err);
        });
      }
      this.dataCondition.set();
    }
    initQuoteSeries();
    this.intervalID = setInterval(()=>{this.watch();}, tradingWatchTime);
  }

  init(tradingData:TradingData) {
    this.tradingData = tradingData;
    this.initCondition.set();
  }

  setIsWatch(value:boolean) {
    this.isWatch = value;
  }

  async getQuote(fn:GetQuoteCallBack, type:QuoteType, index:number=1) {
    await this.dataCondition.wait();
    const index_limit = index * quoteIndexLength;
    if(this.quoteSeries[type]!.length < index_limit) {
      const param = {
        productId: this.tradingData.id,
        limit: index_limit,
      }
      let apiData;
      if (type == QuoteType.Daily) {
        apiData  = api.getQuoteDailyList(param);
      }
      else if ( type == QuoteType.Weekly) {
        apiData = api.getQuoteWeeklyList(param);
      }
      else {
        apiData = api.getQuoteMonthlyList(param);
      }
      await apiData.then((res:any) => {
        const data = getDBApiResData(res);
        if(testMode) {
          console.log("Trading getQuote() api data:");
          console.log(data);
        }
        this.quoteSeries[type] = data.reverse();
      }).catch(err => {
        console.log("Trading.getQuote() api error: " + err);
      });

    }
    fn(this.quoteSeries[type]!);
  }

  async watch() {
    if ((this.isTipWatch.value || this.isWatch) && !this.isWatchDoing) {
      this.isWatchDoing = true;
      await this.initCondition.wait();
      const code = this.tradingData.code;
      const invalid = this.watchInvalid;
      const exchange = this.tradingData.exchange;
      const apiData = api.getRealtimeQuote({code, exchange, invalid});
      apiData.then((res:any) => {
        this.watchData.value = res.data || this.watchData.value || this.quoteSeries[QuoteType.Daily].at(-1);
        for(const tip of this.tipMap.value.values()){
          tip.alert(res.data);
        }
        this.isWatchDoing = false;
        const date = new Date();
        const hour = date.getHours();
        const min = date.getMinutes();
        if((hour>11 && hour <13) || (hour==11 && min >35) ||  (hour == 16 && min > 20) || hour > 16) {
          this.watchInvalid = true;
        }
        else {
          this.watchInvalid = false;
        }
      }).catch(err => {

        if(g_isUseInternet.value){
          console.log("Trading.watch() api error:" + err);
        }
        else {
          this.watchData.value = this.watchData.value || this.quoteSeries[QuoteType.Daily].at(-1);
          for(const tip of this.tipMap.value.values()){
            tip.alert(this.watchData.value);
          }
        }

        this.isWatchDoing = false;
      });
    }
  }

  getPriceTip():Tip[] {
    const tipList:Tip[] = [];
    for(const tip of this.tipMap.value.values()) {
      if(tip.active.value && (tip.type == TipType.PriceDownTip || tip.type == TipType.PriceUpTip)) {
        tipList.push(tip);
      }
    }
    return tipList

  }

  getWatchData() {
    return this.watchData.value;
  }

  destructor() {
    console.log("Trading.destructor()");
    clearInterval(this.intervalID);
  }

  destroyed() {
    console.log("Trading.destroyed()");
  }

}
