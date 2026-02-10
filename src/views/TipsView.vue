<script lang="ts" setup name="TipsView">
import { g_indexTableName } from '@/stores/globle';
import { computed, onBeforeMount, ref, watch } from 'vue';
import TipDrawer from '@/components/drawer/TipDrawer.vue';
import { useTipDrawerCurrentTipStore } from '@/stores/component';
import TipControlButton from '@/components/utils/TipControlButton.vue';
import { g_tipMap } from '@/lib/util.data.tip';
import { FilterMatchMode, FilterOperator } from '@primevue/core/api';
import { TipType, Tip, tipTypeList } from '@/lib/util.data.tip';
import { addTradingTable } from '@/components/table/table';
import TipTag from '@/components/utils/TipTag.vue';
import { searchTradingData } from '@/lib/util.data.common';
import type { TradingData } from '@/lib/util.data.trading';

g_indexTableName.value = "Tips";
const tipDrawerDispaly = ref(false);
const refresh = ref(0);
const currentTipStore = useTipDrawerCurrentTipStore();
const tipDrawerName = "TipView_TipDrawer";
const tipList = computed(()=>Array.from(g_tipMap.values()));
const searchString = ref("");
const searchList = ref<TradingData[]>();
const curerntTradingData = ref<TradingData>()
const popoSearch = ref();
const popoToggle = (event) => {
    popoSearch.value.toggle(event);
}

watch(searchString, (newVal) => {
  if(newVal.length > 4) {
    searchTradingData((dataList:TradingData[]) => {
      searchList.value = dataList;
    }, newVal);
  }
});

function searchOnEnter() {
  searchTradingData((dataList:TradingData[]) => {
    searchList.value = dataList;
  }, searchString.value,);
}

watch(searchString, (newVal) => {
  if(newVal === "") {
    searchList.value = [];
  }
});


const popoSelectMemberOnClick = (data:TradingData) => {
    curerntTradingData.value = data;
}

const curerntTradingDataString = computed(()=>{
  return curerntTradingData.value?.name ? `${curerntTradingData.value?.name} (${curerntTradingData.value?.code})` : null;
})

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

onBeforeMount(() => {
  initTipFilters();
});

const isDataReady = computed<boolean>(()=>{
  if(tipList.value.length !== undefined && tipList.value.length >= 0){
    for(const tip of tipList.value){
      if(tip && tip.isAlert.value !== undefined){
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

</script>



<template>
  <div class="table-main">
    <div class="grid grid-cols-12 gap-4">

      <div class="col-span-12">
        <div class="card p-[2rem]">
          <div class="grid grid-cols-12 gap-4">
            <div class="col-span-12 xl:col-span-2">
              <InputGroup>
                <InputGroupAddon>
                  <i class="pi pi-search" />
                </InputGroupAddon>
                <InputText v-model="searchString" placeholder="Search TradingData" type="text" size="large" @keyup.enter="searchOnEnter" @click="popoToggle"/>
                <InputGroupAddon>
                  <Button icon="pi pi-times" variant="text" rounded @click="searchString=''"/>
                </InputGroupAddon>
              </InputGroup>
              <Popover ref="popoSearch">
                <div class="flex flex-col gap-4 w-[15rem]">
                    <div>
                        <ul class="list-none p-0 m-0 flex flex-col">
                            <li v-for="(tradingData, index) in searchList" :key="index" class="flex items-center gap-2 px-2 py-3 hover:bg-emphasis cursor-pointer     rounded-border" @click="popoSelectMemberOnClick(tradingData)">
                                <div>
                                    <span class="font-medium">{{ tradingData.name }}</span>
                                    <div class="text-normal text-surface-500 dark:text-surface-400">{{ tradingData.code}}</div>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>
              </Popover>
            </div>

            <div class="col-span-12 xl:col-span-2">
              <InputGroup>
              <FloatLabel>
                  <InputText id="over_label" v-model="curerntTradingDataString" :disabled="true"/>
                  <label for="over_label">Current TradingData</label>
              </FloatLabel>
              <InputGroupAddon>
                  <Button icon="pi pi-times" variant="text" rounded @click="curerntTradingData=undefined"/>
                </InputGroupAddon>
              </InputGroup>
            </div>
            <div class="col-span-12 xl:col-span-1">
              <tip-control-button v-if="curerntTradingData" v-model:tip-drawer-display="tipDrawerDispaly" v-model:refresh="refresh" :use-label="true" type='add'
              :value="curerntTradingData!" size="large" :tip-drawer-name="tipDrawerName" variant=""></tip-control-button>
              <Button  v-else :disabled="true" size="large" severity="danger" icon="pi pi-plus" label="Add"></Button>
            </div>
          </div>
        </div>
      </div>

      <div class="col-span-12">
        <div class="card">
          <div class="card-header items-center gap-4">
            <div class="title">Tip List</div>
            <Button type="button" icon="pi pi-filter-slash" label="Clear" size="small" variant="outlined" @click="clearTipFilters" />
            <IconField>
              <InputIcon>
                  <i class="pi pi-search" />
              </InputIcon>
              <InputText v-model="tipFilters['global'].value" placeholder="Keyword Search" />
            </IconField>
          </div>
          <div class="card-body" :key="refresh">
            <DataTable v-model:filters="tipFilters" :value="tipList" filterDisplay="menu" stripedRows :loading="!isDataReady" showGridlines
            scroll-height="60rem" :row-hover="true" table-style="min-width: [30rem]" :globalFilterFields="['detail', 'target_str', 'tradingDataName', 'tradingDataCode']">
              <template #empty> Not found. </template>
              <template #loading> Loading data. Please wait. </template>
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

              <Column field="tradingDataName" header="TradingData">
                <template #body="slotProps">
                  <Button variant="text" severity="info" @click="addTradingTable(slotProps.data.tradingDataId)">{{slotProps.data.tradingDataName+" ("+slotProps.data.tradingDataCode+")"}}</Button>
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
        </div>
      </div>
    </div>
  </div>
  <tip-drawer v-model="tipDrawerDispaly" v-model:refresh="refresh" :drawer-name="tipDrawerName"></tip-drawer>
</template>



<style scope>

</style>
