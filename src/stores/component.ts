import type { Tip } from '@/lib/util.data.tip';
import { defineStore } from 'pinia';


export const useTipDrawerCurrentTipStore = defineStore(
  'currentTip',
  () => {
    // let currentTip:Tip;
    const currentTipMap = new Map<string, Tip>();

    function setCurrent(key:string, data:Tip) {
      // currentTip = data;
      currentTipMap.set(key, data);
    }

    function getCurrent(key:string) :Tip {
      return currentTipMap.get(key)!;
    }
    return { setCurrent, getCurrent};
  }
)
