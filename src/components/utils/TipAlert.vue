<script lang="ts" setup>
import { tipElement, alertElement } from './tip.alert';
import { addTab } from '../table/table';
import { getTradingKey } from '@/lib/util.lib';
import { TableType } from '../table/table';
import { Tip } from '@/lib/util.data.tip';


type TipAlertType = "message" | "box";

defineProps<{tip:Tip,type:TipAlertType}>()




function alertItermClick(tip:Tip) {
  const tradingKey = getTradingKey(tip.tradingDataId)
  addTab(tip.tradingKey, tip.tradingDataName, TableType.TradingTable,{title:tip.tradingDataName,tradingKey});
}


</script>



<template>
  <div v-if="type == 'message'" class="tip-alert">
    <div :class="'message ' + alertElement[tip.type].type" @click="alertItermClick(tip)">
      <span  class="title">{{ tip.tradingDataName }}</span>
      <div class="tag">{{tipElement[tip.type].title}}</div>
      <span  class="detail">{{ tip.target_str }}</span>
    </div>
  </div>

  <div v-else class="tip-alert">
    <!-- <div class="p-toast p-component"> -->
    <div :class="'box '+ alertElement[tip.type].type">
      <div class="tag box-tag">{{tipElement[tip.type].title}}</div>
      <div class="box-content">
        <div class="box-text">
          <span class="title">{{ "target: " }}</span><span class="target-detail">{{ tip.target_str }}</span>
        </div>
        <div class="box-text">
          <span class="title">{{ "detail: " }}</span><span class="detail">{{ tip.detail }}</span>
        </div>
      </div>

    </div>
  </div>

</template>



<style scope>

</style>
