<script lang="ts" setup name="TradingView">
import { addTab, TableType } from '@/components/table/table';
import type { Favor, Hold } from '@/lib/util.data.favor.hold';
import { getTradingData, Trading, type TradingData } from '@/lib/util.data.trading';
import { getTradingKey } from '@/lib/util.lib';
import { testMode } from '@/stores/config';
import { g_currentUser, g_favorMap, g_holdMap, g_indexTableName, g_tradingDataMap, g_tradingMap } from '@/stores/globle';
import { computed } from 'vue';

g_indexTableName.value = "Trading";
const favorList = computed(() => Array.from(g_favorMap.values()));
const holdList = computed(() => Array.from(g_holdMap.values()));
function favorHoldButtonOnClock(favor:Favor|Hold) {
  favor.delete(g_currentUser.value);
}

function favorHoldOnclickAddTradingTable(data:Favor|Hold) {
  getTradingData((tradingData: TradingData)=>{
    const tradingKey = getTradingKey(tradingData.id);
    if(!g_tradingMap.has(tradingKey)) {
      const trading = new Trading(tradingKey, tradingData, false);
      g_tradingMap.set(tradingKey, trading);
    }
    if(testMode) {
      console.log("favorHoldOnclickAddTradingTable: ", tradingData.name)
    }
    addTab(tradingKey, tradingData.name, TableType.TradingTable, {
      title: tradingData!.name,
      tradingKey: tradingKey,
    });
  }, data.tradingDataId);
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
  <Fluid class="grid grid-cols-12 gap-8">
    <div class="col-span-12 xl:col-span-3">
      <div class="card h-[40rem]">
        <div class="header">
          <i class="pi pi-bookmark-fill mr-2" style="color: var(--p-red-500); font-size: 1.2rem"></i>
          <div class="title">Hold</div>
          <div class="title">({{holdList.length}})</div>
        </div>
        <div class="body">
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
        <div class="header">
          <i class="pi pi-eye mr-2" style="font-size: 1.2rem"></i>
          <div class="title">Hold Tips</div>

        </div>
        <div class="body"></div>
      </div>
    </div>

    <div class="col-span-12 xl:col-span-3">
      <div class="card h-[40rem]">
        <div class="header">
          <i class="pi pi-star-fill mr-2" style="color: var(--p-orange-500); font-size: 1.2rem"></i>
          <div class="title">Favor</div>
          <div class="title">({{favorList.length}})</div>
        </div>
        <div class="body">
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
        <div class="header">
          <i class="pi pi-eye mr-2" style="font-size: 1.2rem"></i>
          <div class="title">Favor Tips</div>
        </div>
        <div class="body">

        </div>
      </div>
    </div>


  </Fluid>
</div>
</template>




<style scope>

</style>
