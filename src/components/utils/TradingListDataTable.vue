<script lang="ts" setup>
import { computed, ref, watch, onBeforeMount } from 'vue';
import type { Trading } from '@/lib/util.data.trading';
import { g_tradingMap } from '@/stores/globle';
import TipDrawer from '../drawer/TipDrawer.vue';
import { TipType, tipTypeList } from '@/lib/util.data.tip';
import TipControlButton from './TipControlButton.vue';
import TipTag from '@/components/utils/TipTag.vue';
import { FilterMatchMode, FilterOperator } from '@primevue/core/api';
import { addTradingTable } from '@/components/table/table';
import { testMode } from '@/stores/config';

interface IPropsData {
  height: string;
  tableKey: string;
}

const props = defineProps<IPropsData>();

// const tradingList = defineModel<Trading[]>({required:true});
const tradingKeyList = defineModel<string[]>({required:true});

const tradingList = computed(()=>{
  const tradingList: Trading[] = [];
  for(const item of tradingKeyList.value) {
    if(g_tradingMap.has(item)) {
      tradingList.push(g_tradingMap.get(item)!);
    }
  }
  return tradingList;
});

const tipDrawerName =  "TradingListDataTable_TipDraw_" + props.tableKey;
const tipDrawerDispaly = ref(false);
const refresh = ref(0);

const expandedRows = ref({});

const collapseAll = () => {
  expandedRows.value = {};
}

const tradingFilters = ref();
const clearTradingFilters = () => {
    initTradingFilters();
};
const initTradingFilters = () => {
    tradingFilters.value = {
        global: { value: "", matchMode: FilterMatchMode.CONTAINS },
        "tipAlert.value": {operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.GREATER_THAN_OR_EQUAL_TO }]},
    };
}


const tipFilters = ref();
const clearTipFilters = () => {
    initTipFilters();
};
const initTipFilters= () => {
    tipFilters.value = {
        global: { value: "", matchMode: FilterMatchMode.CONTAINS },
        "isAlert.value": { value: null, matchMode: FilterMatchMode.EQUALS },
        type: { operator: FilterOperator.OR, constraints: [{ value: null, matchMode: FilterMatchMode.EQUALS }] },
    };
}



const isDataReady = computed<boolean>(()=>{
  if(tradingList.value.length !== undefined && tradingList.value.length >= 0){
    for(const trading of tradingList.value){
      if(trading && trading.watchData.value !== undefined && trading.watchData.value.pct_chg !== undefined &&
      trading.tipAlert.value !== undefined && trading.tipCount.value !== undefined){
        continue;
      }
      else {
        return false
      }
    }
    return true;
  }
  return false;
});

watch(isDataReady, (newVal, oldVal)=>{
  if(newVal == true && oldVal == false) {
    initTradingFilters();
    initTipFilters();
  }
})

const check = ref();

watch(check,(newVal) => {
  console.log(newVal);
});

onBeforeMount(()=>{
  if(isDataReady.value) {
    initTradingFilters();
    initTipFilters();
  }
});

</script>



<template>

  <DataTable v-if="isDataReady == false" :value="tradingList" :scroll-height=props.height table-style="min-width: [30rem]">
    <Column expander style="width: 5rem" />
    <Column field="code" header="Name">
        <template #body>
            <Skeleton />
        </template>
    </Column>
    <Column field="name" header="Alert">
        <template #body>
            <Skeleton />
        </template>
    </Column>
    <Column field="category" header="%">
        <template #body>
            <Skeleton />
        </template>
    </Column>
    <Column field="quantity" header="Close">
        <template #body>
            <Skeleton />
        </template>
    </Column>
    <Column field="quantity" header="Open">
        <template #body>
            <Skeleton />
    </template>
    </Column>
        <Column field="quantity" header="High">
        <template #body>
            <Skeleton />
        </template>
    </Column>
        <Column field="quantity" header="Low">
        <template #body>
            <Skeleton />
        </template>
    </Column>
  </DataTable>



  <DataTable v-if="isDataReady == true" v-model:expandedRows="expandedRows" :value="tradingList" data-key="tradingKey" :scroll-height=props.height :row-hover="true" showGridlines
  table-style="min-width: [30rem]" :key="refresh" stripedRows v-model:filters="tradingFilters" :globalFilterFields="['tradingData.name', 'tradingData.code']" filterDisplay="menu" >
    <template #header>
      <div class="flex flex-wrap justify-between">
          <div class="flex flex-row gap-2">
            <Button type="button" icon="pi pi-filter-slash" label="Clear" variant="outlined" @click="clearTradingFilters" />
            <IconField>
                <InputIcon>
                    <i class="pi pi-search" />
                </InputIcon>
                <InputText v-model="tradingFilters['global'].value" placeholder="Keyword Search" />
            </IconField>
        </div>
        <Button variant="text" icon="pi pi-minus" label="Collapse All" @click="collapseAll" />
      </div>
    </template>
    <template #empty> Not found. </template>
    <Column expander style="width: 5rem" />


    <Column field="tipAlert.value" header="Alert" filterField="tipAlert.value" sortable :showFilterMatchModes="false" dataType="number" style="min-width: 8rem;">
      <template #header>
        <span class="pi pi-bell" style="color: var(--p-red-500);"></span>
      </template>
      <template #body="slotProps">
        <AvatarGroup>
          <Avatar :label="slotProps.data.tipCount.value.toString()" shape="circle" style="color: var(--text-color);"/>
          <Avatar v-if="slotProps.data.tipAlert.value>0" :label="'+' + slotProps.data.tipAlert.value" shape="circle" style="background-color: var(--p-red-500); color: var(--p-content-background);" />
        </AvatarGroup>
      </template>

      <template #filter="{ filterModel }">
        <div class="flex flex-row items-center gap-1">

          <RadioButton v-model="filterModel.value" inputId="trading-alert" :value="1" />
          <Avatar icon="pi pi-bell"  shape="circle" style="background-color: var(--p-red-500); color: var(--p-content-background);" />
          <label for="trading-alert" class="font-bold">Alerting</label>
        </div>
      </template>
    </Column>
    <Column field="tradingData.name" header="Name">
      <template #body="slotProps">
        <Button variant="text" severity="info" @click="addTradingTable(slotProps.data.tradingData)">{{slotProps.data.tradingData.name+" ("+slotProps.data.tradingData.code+")"}}</Button>
      </template>
    </Column>
    <Column field="watchData.value.pct_chg" header="%" sortable style="min-width: 8rem;" >
      <template #body="slotProps">
        <span :style="slotProps.data.watchData.value.pct_chg>0?'color: var(--p-red-500);': 'color: var(--p-green-500);'">{{slotProps.data.watchData.value.pct_chg}}</span>
      </template>
    </Column>
    <Column field="watchData.value.close" header="Close">
      <template #body="slotProps">
        <span :style="slotProps.data.watchData.value.pct_chg>0?'color: var(--p-red-500);': 'color: var(--p-green-500);'">{{slotProps.data.watchData.value.close}}</span>
      </template>
    </Column>
    <Column field="watchData.value.turn" header="Turn" style="min-width: 8rem;" ></Column>
    <Column field="watchData.value.open" header="Open" style="min-width: 8rem;" ></Column>
    <Column field="watchData.value.high" header="High" style="min-width: 8rem;" >
      <template #body="slotProps">
        <span style="color: var(--p-red-500);">{{slotProps.data.watchData.value.high}}</span>
      </template>
    </Column>
    <Column field="watchData.value.low" header="Low">
      <template #body="slotProps">
        <span style="color: var(--p-green-500);">{{slotProps.data.watchData.value.low}}</span>
      </template>
    </Column>
    <template #expansion="slotProps">
      <div class="p-4">
        <DataTable v-model:filters="tipFilters" :value="Array.from(slotProps.data.tipMap.value.values())" filterDisplay="menu" stripedRows :globalFilterFields="['detail', 'target_str']" showGridlines>
          <template #header>
            <div class="flex flew-row items-center gap-4">
              <span class=" font-semibold">Tips</span>
              <Button type="button" icon="pi pi-filter-slash" label="Clear" size="small" variant="outlined" @click="clearTipFilters" />
              <IconField>
                <InputIcon>
                    <i class="pi pi-search" />
                </InputIcon>
                <InputText v-model="tipFilters['global'].value" size="small" placeholder="Keyword Search" />
              </IconField>
              <tip-control-button v-model:tip-drawer-display="tipDrawerDispaly" v-model:refresh="refresh" type='add' :value="slotProps.data.tradingData" size="small" :tip-drawer-name="tipDrawerName" ></tip-control-button>
            </div>
          </template>
          <Column field="isAlert.value" header="Alert" dataType="boolean"  filterField="isAlert.value" :showFilterMatchModes="false">
            <template #body="slotProps">
              <Avatar v-if="slotProps.data.isAlert.value" shape="circle" icon="pi pi-info" style="background-color:var(--p-red-500); color: var(--p-content-background);" />
            </template>
            <template #filter="{ filterModel }">
              <div class="flex flex-row items-center gap-1">
                <RadioButton v-model="filterModel.value" inputId="tip-alert" :value="true" />
                <Avatar icon="pi pi-bell"  shape="circle" style="background-color: var(--p-red-500); color: var(--p-content-background);" />
                <label for="tip-alert" class="font-bold">Alerting</label>
              </div>
            </template>
          </Column>
          <Column field="type" header="Type" sortable :showFilterMatchModes="false">
            <template #body="slotProps">
              <tip-tag :tip="slotProps.data"></tip-tag>
            </template>
            <template #filter="{ filterModel }">
              <Select v-model="filterModel.value" :options="tipTypeList" placeholder="Select One" showClear>
                <template #value="slotProps">
                  <tip-tag :tip-type="slotProps.value ? slotProps.value : TipType.Undefine "></tip-tag>
                </template>
                <template #option="slotProps">
                  <tip-tag :tip-type="slotProps.option"></tip-tag>
                </template>
              </Select>
            </template>
          </Column>
          <Column field="target_str" header="Traget"></Column>
          <Column field="startTime" header="Start Time"></Column>
          <Column field="detail" header="Detail"></Column>
          <Column field="targetMata.calc" header="Calc" sortable>
            <template #body="slotProps">
              {{ slotProps.data.targetMata.calc.toFixed(2) }}
            </template>
          </Column>
          <Column field="targetMata.remain" header="Remain" sortable>
            <template #body="slotProps">
              {{ slotProps.data.targetMata.remain.toFixed(2) }}
            </template>
          </Column>
          <Column field="" header="Operation">
            <template #body="slotProps">
              <tip-control-button v-model:tip-drawer-display="tipDrawerDispaly" v-model:refresh="refresh" type='group' :value="slotProps.data.tipId" size="small" :use-label="true" :tip-drawer-name="tipDrawerName"></tip-control-button>
            </template>
          </Column>

        </DataTable>
      </div>
    </template>
  </DataTable>

  <tip-drawer v-model="tipDrawerDispaly" v-model:refresh="refresh" :drawer-name="tipDrawerName"></tip-drawer>

</template>



<style scope>

</style>
