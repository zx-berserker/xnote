import type { Tip } from '@/lib/util.data.tip';
import { defineStore } from 'pinia';


export const useTipDrawerCurrentTipStore = defineStore(
  'currentTip',
  () => {
    let currentTip:Tip;

    function setCurrent(data:Tip) {
      currentTip = data;
    }

    function getCurrent() :Tip {
      return currentTip;
    }
    return { setCurrent, getCurrent};
  }
)
