import api from "@/api/http.api"
import { g_favorMap, g_holdMap } from "@/stores/globle";
import { ref } from "vue";
import {  type TradingData } from "./util.data.trading";
import { testMode } from "@/stores/config";
import { getTradingKey } from "./util.lib";

export interface IFavorHold {
  tradingDataId:number;
  tradingDataName:string;
  tradingDataCode:string;
}

export function isIFavorHold(obj: any): obj is IFavorHold {
  return obj.tradingDataId !== undefined && obj.tradingDataName !== undefined && obj.tradingDataCode !== undefined;
}


class FavorHold {
  tradingDataId:number;
  tradingDataName: string;
  tradingDataCode:string;
  isStored = ref(false);
  tradingKey:string;

  constructor(data:IFavorHold | TradingData) {
    if(isIFavorHold(data)){
      this.tradingDataId = data.tradingDataId;
      this.tradingDataName = data.tradingDataName;
      this.tradingDataCode = data.tradingDataCode;
      this.isStored.value = true;
    }
    else {
      this.tradingDataId = data.id;
      this.tradingDataName = data.name;
      this.tradingDataCode = data.code;
      this.isStored.value = false;
    }
    this.tradingKey = getTradingKey(this.tradingDataId);
  }


}

export class Hold extends FavorHold {
  constructor(data:IFavorHold | TradingData) {
    super(data);
  }
  store(userId=1){
    if (this.isStored.value == false) {
      const apiRet = api.addHold({
        userId: userId,
        tradingDataId: this.tradingDataId,
        tradingDataName: this.tradingDataName,
        tradingDataCode: this.tradingDataCode,
      });
      apiRet.then((res) => {
        // TODO


      }).catch(err => {
        console.log("Hold.store() api error: " + err);
      });
      this.isStored.value = true;
      g_holdMap.set(this.tradingKey, this);
    }

  }

  delete(userId=1) {
    if (this.isStored) {
      const apiRet = api.deleteHold({
        tradingDataId: this.tradingDataId,
        userId: userId,
      });
      apiRet.then((res) => {
        // TODO


      }).catch(err => {
        console.log("Hold.store() api error: " + err);
      });
      this.isStored.value = false;
      g_holdMap.delete(this.tradingKey);
    }
  }
}



export class Favor extends FavorHold {

  constructor(data:IFavorHold | TradingData) {
    super(data);
  }

  store(userId=1){
    if (this.isStored.value == false) {
      const apiRet = api.addFavor({
        userId: userId,
        tradingDataId: this.tradingDataId,
        tradingDataName: this.tradingDataName,
        tradingDataCode: this.tradingDataCode,
      });
      apiRet.then((res) => {
        // TODO


      }).catch(err => {
        console.log("Favor.store() api error: " + err);
      });
      this.isStored.value = true;
      g_favorMap.set(this.tradingKey, this);
    }

  }

  delete(userId=1) {
    if (this.isStored) {
      const apiRet = api.deleteFavor({
        tradingDataId: this.tradingDataId,
        userId: userId,
      });
      apiRet.then((res) => {
        // TODO


      }).catch(err => {
        console.log("Favor.store() api error: " + err);
      });
      this.isStored.value = false;
      g_favorMap.delete(this.tradingKey);
    }
  }
}
