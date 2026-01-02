<script lang="ts" setup name="TradingView">
import { addTradingTable } from '@/components/table/table';
import type { Favor, Hold } from '@/lib/util.data.favor.hold';
import type { Trading } from '@/lib/util.data.trading';
import { getTradingKey } from '@/lib/util.lib';
import { testMode } from '@/stores/config';
import { g_currentUser, g_favorMap, g_holdMap, g_indexTableName, g_tradingMap } from '@/stores/globle';
import { ref, computed } from 'vue';
import TradingListDataTable from '@/components/utils/TradingListDataTable.vue';



g_indexTableName.value = "TradingView";

const favorList = computed(() => Array.from(g_favorMap.values()));
const holdList = computed(() => Array.from(g_holdMap.values()));

const holdTradingKeyList = computed(()=>{
  const tradingKeyList: string[] = [];
  for(const item of g_holdMap.values()) {
    tradingKeyList.push(item.tradingKey);
  }
  return tradingKeyList;
});

const favorTradingKeyList = computed(()=>{
  const tradingKeyList: string[] = [];
  for(const item of g_favorMap.values()) {
    tradingKeyList.push(item.tradingKey);
  }
  return tradingKeyList;
});



const tradingListDataClass = "30rem";



function favorHoldButtonOnClock(favor:Favor|Hold) {
  favor.delete(g_currentUser.value);
}

function favorHoldOnclickAddTradingTable(data:Favor|Hold) {
  addTradingTable(data.tradingDataId);
}

function getTradingAlert(tradingDataId:number) {
  const tradingKey = getTradingKey(tradingDataId);
  const trading = g_tradingMap.get(tradingKey)
  if(trading) {
    return trading.tipAlert;
  }
  return undefined;
}



</script>


<template>
<div class="table-main">
  <div class="grid grid-cols-12 gap-8">
    <div class="col-span-12 xl:col-span-3">
      <div class="card h-[40rem]">
        <div class="card-header">
          <i class="pi pi-bookmark-fill mr-2" style="color: var(--p-red-500); font-size: 1.2rem"></i>
          <div class="title">Hold</div>
          <div class="title">({{holdList.length}})</div>
        </div>
        <div class="card-body">
          <Listbox :options="holdList" class="w-full" list-style="max-height:33rem">
            <template #option="slotProps">
              <div class="flex items-center justify-between w-full">
                <div class="flex flex-row w-full" @click="favorHoldOnclickAddTradingTable(slotProps.option)">
                  <div class="font-semibold mr-2 text-xl">{{ slotProps.option.tradingDataName }}</div>
                  <div class="font-semibold mr-2 text-xl">({{ slotProps.option.tradingDataCode }})</div>
                </div>
                <div class="flex flex-row items-center">
                  <AvatarGroup v-if="getTradingAlert(slotProps.option.tradingDataId)?.value" class="mr-2">
                    <Avatar icon="pi pi-bell"  shape="circle" style="background-color: var(--p-red-500); color: var(--p-content-background);" />
                    <Avatar :label="'+' + getTradingAlert(slotProps.option.tradingDataId)?.value" shape="circle" style="color: var(--p-red-500);"/>
                  </AvatarGroup>
                  <Button icon="pi pi-bookmark-fill" severity="danger" variant="text" rounded @click="favorHoldButtonOnClock(slotProps.option)"></Button>
                </div>
              </div>
            </template>
          </Listbox>
        </div>
      </div>
    </div>

    <div class="col-span-12 xl:col-span-9">
      <div class="card h-[40rem]">
        <div class="card-header">
          <i class="pi pi-eye mr-2" style="font-size: 1.2rem"></i>
          <div class="title">Hold Trading</div>
        </div>
        <div class="card-body">
          <trading-list-data-table v-model="holdTradingKeyList" table-key="HoldTrading" :height="tradingListDataClass"></trading-list-data-table>
        </div>
      </div>
    </div>

    <div class="col-span-12 xl:col-span-3">
      <div class="card h-[40rem]">
        <div class="card-header">
          <i class="pi pi-star-fill mr-2" style="color: var(--p-orange-500); font-size: 1.2rem"></i>
          <div class="title">Favor</div>
          <div class="title">({{favorList.length}})</div>
        </div>
        <div class="card-body">
          <Listbox :options="favorList" class="w-full" list-style="max-height:33rem">
            <template #option="slotProps">
              <div class="flex items-center justify-between w-full">
                <div class="flex flex-row w-full" @click="favorHoldOnclickAddTradingTable(slotProps.option)">
                  <div class="font-semibold mr-2 text-xl">{{ slotProps.option.tradingDataName }}</div>
                  <div class="font-semibold mr-2 text-xl">({{ slotProps.option.tradingDataCode }})</div>
                </div>
                <div class="flex flex-row items-center">
                  <AvatarGroup v-if="getTradingAlert(slotProps.option.tradingDataId)?.value" class="mr-2">
                    <Avatar icon="pi pi-bell"  shape="circle" style="background-color: var(--p-red-500); color: var(--p-content-background);" />
                    <Avatar :label="'+' + getTradingAlert(slotProps.option.tradingDataId)?.value" shape="circle" style="color: var(--p-red-500);"/>
                  </AvatarGroup>
                  <Button icon="pi pi-star-fill" severity="warn" variant="text" rounded @click="favorHoldButtonOnClock(slotProps.option)"></Button>
                </div>
              </div>
            </template>
          </Listbox>
        </div>
      </div>
    </div>
    <div class="col-span-12 xl:col-span-9">
      <div class="card h-[40rem]">
        <div class="card-header">
          <i class="pi pi-eye mr-2" style="font-size: 1.2rem"></i>
          <div class="title">Favor Tips</div>
        </div>
        <div class="card-body">
          <trading-list-data-table v-model="favorTradingKeyList" table-key="favorTrading" :height="tradingListDataClass"></trading-list-data-table>
        </div>
      </div>
    </div>


  </div>
</div>
</template>




<style scope>

</style>
