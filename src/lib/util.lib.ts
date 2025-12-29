export class ConditionVariable {
  condition:any;
  promise:any;
  constructor() {
    this.promise = new Promise((reslove) => {
      this.condition = reslove;
    })
  }

  wait() {
    return this.promise;
  }

  set() {
    this.condition();
  }
}

export declare type TypeString<T extends string> = (string & {}) | T;


export function getTradingKey(tradingDataId:number):string {
  return "" + tradingDataId;
}
