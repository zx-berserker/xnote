export class ConditionVariable {
  condition:any;
  promise:any;
  constructor() {
    this.promise = new Promise((reslove) => {
      this.condition = reslove;
    });
  }

  wait() {
    return this.promise;
  }

  set() {
    this.condition();
  }
}


export class MultiConditionVariable {
  promise:any;
  condition:any;
  variableList: ConditionVariable[];
  constructor(list: ConditionVariable[]) {
    this.variableList = list;
    this.promise = new Promise((reslove) => {
      this.condition = reslove;
    });
    this.init();
  }

  wait() {
    return this.promise;
  }

  async init() {
    for(const item of this.variableList) {
      await item.wait();
    }
    this.condition();
  }
}




export declare type TypeString<T extends string> = (string & {}) | T;


export function getTradingKey(tradingDataId:number):string {
  return "" + tradingDataId;
}
