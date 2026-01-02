import { ref, reactive, computed, shallowReactive } from "vue";
import  dayjs  from "dayjs";
import { ConditionVariable } from "./util.lib";
import api, { getDBApiResData } from "@/api/http.api"
import { testMode } from "@/stores/config";
import { getTradingKey } from "./util.lib";

export const g_tipAlertRefresh = ref(0);
export const g_tipCount = computed(() => g_tipMap.size);
export const g_tipMap = shallowReactive<Map<string,Tip>>(new Map<string,Tip>());

export enum TipType {
  PriceUpTip = 1,
  PriceDownTip = 2,
  VolumeTip = 3,
  TurnTip = 4,
  TimeTip = 5,
  Undefine = 100,
};

export const tipTypeList: number[] = [];
for(const item in TipType) {
  if(isNaN(Number(item))){
    continue;
  }
  tipTypeList.push(Number(item));
}

export function getTipTypeList() {
  const tipTypeList: any[] = [];
  for(const item in TipType) {
    if(isNaN(Number(item))){
      continue;
    }
    tipTypeList.push(Number(item));
  }
  return tipTypeList;
}

const tipAlertFunction = {
  0:(param1:any, param2:any)=>false,
  1:(param1:any, param2:any)=>false,
  2:(param1:any, param2:any)=>false,
  3:(param1:any, param2:any)=>false,
  4:(param1:any, param2:any)=>false,
  5:(param1:any, param2:any)=>false,
};

// const tipAlertFunction1 = {
tipAlertFunction[TipType.PriceUpTip] = (obj:Tip, realtimeData:any):boolean =>{
    if(obj.type != TipType.PriceUpTip) {
      return false;
    }
    obj.targetMata.remain = obj.target - realtimeData.close;
    obj.targetMata.calc = (obj.target - realtimeData.close) / realtimeData.close * 100;
    if( realtimeData.close > obj.target) {
      return true
    }

    return false;
};
tipAlertFunction[TipType.PriceDownTip] = (obj:Tip, realtimeData:any):boolean =>{
    if(obj.type != TipType.PriceDownTip) {
      return false;
    }
    obj.targetMata.remain = (obj.target - realtimeData.close)
    obj.targetMata.calc = (obj.target - realtimeData.close) / realtimeData.close * 100;
    if ( realtimeData.close < obj.target) {
      return true
    }
    return false;
};
tipAlertFunction[TipType.VolumeTip] = (obj:Tip, realtimeData:any):boolean =>{
    if(obj.type != TipType.VolumeTip) {
      return false;
    }
    const now = obj.targetBase + realtimeData.volume;
    if(now > obj.target) {
      return true;
    }

    return false;
};
tipAlertFunction[TipType.TurnTip] = (obj:Tip, realtimeData:any):boolean =>{
    if(obj.type != TipType.TurnTip) {
      return false;
    }
    const now = obj.targetBase + realtimeData.turn;
    if(now > obj.target) {
      return true;
    }

    return false;
};
tipAlertFunction[TipType.TimeTip] = (obj:Tip, realtimeData:any):boolean =>{
    if(obj.type != TipType.TimeTip) {
      return false;
    }
    const now = dayjs(realtimeData.time).valueOf();
    obj.targetMata.remain = obj.target - now;
    obj.targetMata.calc = Math.ceil((obj.target - now) / 86400000);
    if (now > obj.target) {
      return true;
    }
    return false;
};


export interface ITip {
  tipId?: string,
  type?: TipType,
  tradingDataId?: number,
  tradingDataName?: string,
  detail?: string,
  active?: boolean,
  startTime?:string,
  target?: number,
};

export class Tip {

  tipId: string = ""; //时间戳
  type: TipType;
  tradingKey: string;
  tradingDataId: number;
  tradingDataName: string;
  detail: string = "";
  active = ref(false);
  startTime: string;
  isStored = false;
  target: number;
  initCondition = new ConditionVariable();
  isAlert = ref(false)
  isAlertingProcess = false;
  dateNow;
  targetBase = 0;
  target_str:string = "";
  targetMata = reactive({
    remain: 0,
    calc: 0,
  });

  constructor(tip: ITip, isStored:boolean) {
    this.tipId = tip.tipId!;
    this.type = tip.type!;
    this.tradingKey = getTradingKey(tip.tradingDataId!);
    this.tradingDataId = tip.tradingDataId!;
    this.tradingDataName = tip.tradingDataName!;
    this.detail = tip.detail!;
    this.active.value = tip.active!
    this.startTime = tip.startTime!;
    this.isStored = isStored!;
    this.target = tip.target!;
    this.dateNow = dayjs().format("YYYY-MM-DD");
    if (tip.type == TipType.TimeTip) {
      this.target_str = dayjs(this.target).format('YYYY-MM-DD');
    }
    else {
      this.target_str = String(this.target);
    }
    if (isStored) {
      this.init();
    }
  }

  setActive(value:boolean) {
    this.active.value = value;
    if(value == false) {
      this.closeAlert();
    }
  }

  init() {
    if(this.type == TipType.PriceDownTip ||
      this.type == TipType.PriceUpTip ||
      this.type == TipType.TimeTip){
        this.initCondition.set();
        return;
    }
    const apiData = api.getQuoteDailyList({
      productId: this.tradingDataId,
      startDate: this.startTime,
      endDate: this.dateNow,
    });
    apiData.then((res:any) => {
      const quoteData:any[]= getDBApiResData(res);
      for(const data of quoteData) {
        if(this.type == TipType.VolumeTip){
          this.targetBase += data.volume;
        }
        else if (this.type == TipType.TurnTip) {
          this.targetBase += data.turn;
        }
      }
      this.targetMata.remain = this.target - this.targetBase;
      this.targetMata.calc = Math.trunc((this.target - this.targetBase)/(this.targetBase / quoteData.length));
      this.initCondition.set();
    }).catch(err => {
      console.log("Tip.init() api error: " + err);
    });
  }



  // TODO
  store(tipParam:ITip, userId=1) {
    if( this.isStored == false) {
      if(testMode) {
        console.log("Tip store()");
        console.log(tipParam);
      }
      for(const key in tipParam) {
        if(testMode) {
          console.log("Tip store() for  key:" + key);

        }
        if( key == "active") {
          this.active.value = tipParam[key]!;
        }
        else if ( key == "detail" ) {
          this.detail = tipParam[key]!;
        }
        else if ( key == "target" ) {
          this.target = tipParam[key]!;
          if (this.type == TipType.TimeTip) {
            this.target_str = dayjs(this.target).format('YYYY-MM-DD');
          }
          else {
            this.target_str = String(this.target);
          }
        }
        else if ( key == "startTime" ) {
          this.startTime = tipParam[key]!;
        }
        else if ( key == "type" ) {
          this.type = tipParam[key]!;
        }
        if(testMode) {
          console.log("Tip update() for key:" + key);

        }
      }

      // TODO apiRet OK => init()
      this.init();
      // TODO DataBase API
      const apiRet = api.addTip(
        {
          tipId: this.tipId,
          type: this.type,
          tradingDataId: this.tradingDataId,
          tradingDataName: this.tradingDataName,
          detail: this.detail,
          active: this.active.value,
          startTime: this.startTime,
          target: this.target,
          userId: userId
        }
      );
      apiRet.then((res) => {
        // TODO


      }).catch(err => {
        console.log("Tip.store() api error: " + err);
      });

      this.isStored = true;
      g_tipMap.set(this.tipId, this);
      g_tipAlertRefresh.value ++;
    }

  }

  update(tipParam:ITip) {
    if(testMode) {
      console.log("Tip update()");
      console.log(tipParam);
    }

    for(const key in tipParam) {
      if(testMode) {
        console.log("Tip update() for start key:" + key);

      }
      switch(key) {
        case "active":
          this.active.value = tipParam[key]!;
          if(tipParam[key] == false) {
            this.closeAlert();
          }
          break;
        case "detail":
          this.detail = tipParam[key]!;
          break;
        case "target":
          this.target = tipParam[key]!;
          if (this.type == TipType.TimeTip) {
            this.target_str = dayjs(this.target).format('YYYY-MM-DD');
          }
          else {
            this.target_str = String(this.target);
          }
          break;
        case "startTime":
          this.startTime = tipParam[key]!;
          break;
        case "type":
          if((this.type == TipType.PriceDownTip || TipType.PriceUpTip) &&
          (tipParam[key] == TipType.PriceDownTip || tipParam[key] == TipType.PriceUpTip)) {
            this.type = tipParam[key];
          }
          break;
      }
      // if( key == "active") {
      //   this.active.value = tipParam[key]!;
      //   if(tipParam[key] == false) {
      //     this.closeAlert();
      //   }
      // }
      // else if ( key == "detail" ) {
      //   this.detail = tipParam[key]!;
      // }
      // else if ( key == "target" ) {
      //   this.target = tipParam[key]!;
      //   if (this.type == TipType.TimeTip) {
      //     this.target_str = dayjs(this.target).format('YYYY-MM-DD');
      //   }
      //   else {
      //     this.target_str = String(this.target);
      //   }
      // }
      // else if ( key == "startTime" ) {
      //   this.startTime = tipParam[key]!;
      // }

      if(testMode) {
        console.log("Tip update() for key:" + key);
      }
    }
    // TODO DataBase API
    const apiRet = api.updateTip(
      {
        tipId: this.tipId,
        type: this.type,
        tradingDataId: this.tradingDataId,
        tradingDataName: this.tradingDataName,
        detail: this.detail,
        active: this.active.value,
        startTime: this.startTime,
        target: this.target,
      }
    );
    apiRet.then((res) => {
        // TODO

    }).catch(err => {
        console.log("Tip.store() api error: " + err);
    });
    g_tipAlertRefresh.value ++;
    if(testMode) {
      console.log("Tip update() end.");

    }
  }


  delete(userId=1) {
    this.active.value = false;
    this.isAlert.value = false;
    // TODO DataBase API
    const apiRet = api.deleteTip(
      {
        tipId: this.tipId,
        userId: userId,
      }
    );
    apiRet.then((res) => {
        // TODO

    }).catch(err => {
        console.log("Tip.store() api error: " + err);
    });

    g_tipMap.delete(this.tipId);

  }

  async alert(realtimeData:any) {
    if(this.active.value && !this.isAlertingProcess) {
      this.isAlertingProcess = true
      await this.initCondition.wait();
      const value = tipAlertFunction[this.type](this,realtimeData);
      if( value ) {
        this.isAlert.value = true;
        // g_tipsAlertArry.value.push(this);
      }
      else {
        this.isAlert.value = false;
      }
      this.isAlertingProcess = false;
    }
  }

  closeAlert() {
    if(testMode) {
      console.log("Tip closeAlert()")
      console.log(this.isAlert.value)
    }
    this.isAlert.value = false;
  }

};

