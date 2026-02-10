<script lang="ts" setup name="NotesView">
import { addTab,TableType } from '@/components/table/table';
import { searchTradingData } from '@/lib/util.data.common';
import { testMode } from '@/stores/config';
import { type TradingData } from '../lib/util.data.trading';
import Fluid from 'primevue/fluid';
import { getTradingKey } from '@/lib/util.lib';
import { g_indexTableName } from '@/stores/globle';
import { commonCronTaskRelease } from '@/lib/util.lib.cron';


g_indexTableName.value = "Notes";

let tradingData:TradingData;
if(testMode) {
   searchTradingData((datalist:any) =>{
    console.log("HomeView")
    console.log(datalist[0])
    tradingData = datalist[0];
    console.log(tradingData);
  },"东方财富");
}

// let inputValue = ref("aaa");

function add () {
  commonCronTaskRelease()
  // const tradingKey = getTradingKey(tradingData.id);
  // const data = {
  //   title: tradingData.name,
  //   tradingKey: tradingKey,
	// }
  // addTab(tradingKey, tradingData.name, TableType.TradingTable, data)
  // console.log(data)

}




</script>



<template>
  <div class="table-main">
    <Fluid>
    <h1>????????????????????????NotesView???????????????</h1>
    <button @click="add">AddTbale</button>
    </Fluid>
  </div>

</template>



<style scope>

</style>
