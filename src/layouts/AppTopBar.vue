<script lang="ts" setup>
import { g_currentUser, g_tradingDataMap, g_tradingMap, g_favorMap, g_holdMap } from "@/stores/globle";
import { useLayout } from './layout';
import { ref, computed, watch } from 'vue';
import Popover from 'primevue/popover';
import OverlayBadge from 'primevue/overlaybadge';
import TipAlert from '@/components/utils/TipAlert.vue';
import AppConfigurator from './AppConfigurator.vue';
import {searchTradingData } from "@/lib/util.data.common";
import { Trading, type TradingData } from "@/lib/util.data.trading";
import { Favor, Hold } from "@/lib/util.data.favor.hold";
import { addTab, addTradingTable, TableType } from "@/components/table/table";
import { testMode } from "@/stores/config";
import { getTradingKey } from "@/lib/util.lib";
import { g_tipMap, g_tipAlertRefresh } from "@/lib/util.data.tip";
import { g_isUseInternet } from "@/stores/globle";




const { toggleMenu, toggleDarkMode, isDarkTheme } = useLayout();
const alertPopover = ref();

const searchVisible = ref(false);
const searchString = ref<string>("");
const searchList = ref<TradingData[]>();
const alertToggle = (event:PointerEvent) => {
  alertPopover.value.toggle(event);
}


const alertNumber = computed(() => {
  let num = 0;
  for(const tip of g_tipMap.values()) {
    if(tip.isAlert.value) {
      num += 1;
    }
  }
  return "" + num;
});

watch(searchString, (newVal) => {
  if(newVal.length > 4) {
    searchTradingData((dataList:TradingData[]) => {
      searchList.value = dataList;
    }, newVal);
  }
});

function searchOnEnter() {
  if (testMode) {
    console.log("searchOnEnter: ",  searchString.value);
  }
  searchTradingData((dataList:TradingData[]) => {
    searchList.value = dataList;
  }, searchString.value,);
}

watch(searchVisible, (newVal) => {
  if(newVal == false) {
    searchString.value = "";
    searchList.value = [];
  }
});

function onClickFavor(tradingData:TradingData) {

  const tradingKey = getTradingKey(tradingData.id);
  let favor:Favor;
  if (g_favorMap.has(tradingKey)) {
    favor = g_favorMap.get(tradingKey)!;
    favor.delete();
  }
  else {
    favor = new Favor(tradingData);
    favor.store(g_currentUser.value);
  }

}

function onClickHold(tradingData:TradingData) {
  if(testMode) {
    console.log(tradingData);
  }

  const tradingKey = getTradingKey(tradingData.id);
  let hold:Hold;
  if (g_holdMap.has(tradingKey)) {
    hold = g_holdMap.get(tradingKey)!;
    hold.delete();
  }
  else {
    hold = new Hold(tradingData);
    hold.store(g_currentUser.value);
  }

}


function addTradingTableOnClick(tradingData:TradingData) {
  addTradingTable(tradingData);
  searchVisible.value = false;
}

function useInternetOnClick() {
  g_isUseInternet.value = !g_isUseInternet.value;
}

</script>



<template>
<div class="layout-topbar">
        <div class="layout-topbar-logo-container">
          <button class="layout-menu-button layout-topbar-action" @click="toggleMenu">
            <i class="pi pi-bars"></i>
          </button>
        </div>

        <div class="layout-topbar-actions">
          <div class="layout-config-menu">

            <button type="button" class="layout-topbar-action" @click="useInternetOnClick">
                <i :class="['fa-regular', { 'fa-link-horizontal': g_isUseInternet, 'fa-link-horizontal-slash': !g_isUseInternet }]"></i>
            </button>

            <Button type="button" label="Search" icon="pi pi-search" badgeSeverity="contrast" variant="outlined" @click="searchVisible = true"/>

            <button type="button" class="layout-topbar-action" @click="toggleDarkMode">
                <i :class="['pi', { 'pi-moon': isDarkTheme, 'pi-sun': !isDarkTheme }]"></i>
            </button>

            <div class="relative">
              <button
              v-styleclass="{ selector: '@next', enterFromClass: 'hidden', enterActiveClass: 'animate-scalein', leaveToClass: 'hidden', leaveActiveClass: 'animate-fadeout', hideOnOutsideClick: true }" type="button" class="layout-topbar-action layout-topbar-action-highlight">
                <i class="pi pi-palette"></i>
              </button>
              <AppConfigurator />
            </div>

            <OverlayBadge :value="alertNumber" severity="danger" >
              <button @click="alertToggle" class="layout-topbar-action">
                <i class="pi pi-bell"></i>
              </button>
            </OverlayBadge>

            <Popover ref="alertPopover" style="width: 18rem;">
              <ul :key="g_tipAlertRefresh">
                <li v-for="tip in g_tipMap.values()" v-show="tip.isAlert.value" :key="tip.tipId">
                  <tip-alert :tip="tip" type="message"></tip-alert>
                </li>
              </ul>
            </Popover>
          </div>

          <button class="layout-topbar-menu-button layout-topbar-action" v-styleclass="{ selector: '@next', enterFromClass: 'hidden', enterActiveClass: 'animate-scalein', leaveToClass: 'hidden',   leaveActiveClass: 'animate-fadeout', hideOnOutsideClick: true }">
            <i class="pi pi-ellipsis-v"></i>
          </button>

          <div class="layout-topbar-menu hidden lg:block">
            <div class="layout-topbar-menu-content">
            <!--  -->
            </div>
          </div>
        </div>

        <Dialog v-model:visible="searchVisible" position="top" :style="{ width: '35rem'}" modal :closable="false"  :dismissableMask="true">
          <template #header>
            <InputGroup style="width: 100%;">
              <InputGroupAddon>
                <InputIcon class="pi pi-search" />
              </InputGroupAddon>
              <InputText v-model="searchString" type="text" size="large" placeholder="Search" fluid @keyup.enter="searchOnEnter"/>
              <InputGroupAddon>
                <Button icon="pi pi-times" variant="text" rounded @click="searchString=''"/>
              </InputGroupAddon>
            </InputGroup>
          </template>

          <Listbox :options="searchList" class="w-full max-h-[50rem]">
            <template #option="slotProps">
              <div class="flex items-center justify-between w-full">
                <div class="flex flex-row w-full" @click="addTradingTableOnClick(slotProps.option)">
                  <div class="text-xl font-semibold mr-2">{{ slotProps.option.code }}</div>
                  <div class="mr-4 text-xl">{{ slotProps.option.name }}</div>
                </div>
                <Button :icon="g_favorMap.has(getTradingKey(slotProps.option.id))? 'pi pi-star-fill' : 'pi pi-star'" severity="warn" variant="text" rounded @click="onClickFavor(slotProps.option)"></Button>
                <Button :icon="g_holdMap.has(getTradingKey(slotProps.option.id))? 'pi pi-bookmark-fill' : 'pi pi-bookmark'" severity="danger" variant="text" @click="onClickHold(slotProps.option)"></Button>
              </div>
            </template>

          </Listbox>

        </Dialog>

</div>
</template>



<style scope>

</style>
