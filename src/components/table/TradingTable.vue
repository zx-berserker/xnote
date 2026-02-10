<script lang="ts" setup name="TradingTable">
import { createChart, CandlestickSeries, type DeepPartial,type TimeChartOptions, ColorType} from "lightweight-charts";
import { onMounted, ref, onUnmounted, watch, computed } from "vue";
import { g_activeTableValue, g_tradingMap, g_favorMap, g_currentUser, g_holdMap } from "@/stores/globle";
import { Trading, QuoteType, getTradingData, type TradingData } from "@/lib/util.data.trading";
import  dayjs  from "dayjs";
import { ConditionVariable } from "@/lib/util.lib";
import { testMode, tradingTableChartUpdateTime } from "@/stores/config";
import { removeTab, type ITradingTableData } from "./table";
import { g_tipMap, TipType, Tip, tipTypeList} from "@/lib/util.data.tip";
import { tipElement } from "../utils/tip.alert";
import TipDrawer from "../drawer/TipDrawer.vue";
import TipAlert from "../utils/TipAlert.vue";
import ConfirmPopup from "primevue/confirmpopup";
import { useConfirm } from 'primevue/useconfirm';
import { Favor, Hold } from "@/lib/util.data.favor.hold";
import { useTipDrawerCurrentTipStore } from "@/stores/component";
import { FilterMatchMode, FilterOperator } from '@primevue/core/api';
import TipTag from "../utils/TipTag.vue";


const tableData = defineProps<{data:ITradingTableData}>();
const tipDrawerDisplay = ref(false);
const tradingTableRefresh = ref(0);
const tipConfirmPopup = useConfirm();
const dateNow = dayjs().format("YYYY-MM-DD");
const tipDrawerName = "tradingTable_tipDrawer_" + tableData.data.tradingKey;
const currentTipStore = useTipDrawerCurrentTipStore();

let currentTip:Tip;


let trading:Trading;
// const trading = ref()
const chartPriceLineMap = new Map<string, any>();
if (g_tradingMap.has(tableData.data.tradingKey)) {
  trading = g_tradingMap.get(tableData.data.tradingKey)!;
  trading.setIsWatch(true);
}
else {
  trading = new Trading(tableData.data.tradingKey);
  getTradingData((data: TradingData) => {
    if(testMode){
      console.log("TradingTable getTradingData: ", tableData.data.title);
      console.log(data)
    }

    if(data) {
      trading.init(data);
      trading.setIsWatch(true);
      tradingTableRefresh.value ++;
    }
  },parseInt(tableData.data.tradingKey))
  g_tradingMap.set(tableData.data.tradingKey, trading);

}

const isInFavorMap = computed(() => g_favorMap.has(tableData.data.tradingKey));
const isInHoldMap = computed(() => g_holdMap.has(tableData.data.tradingKey));

const currentQuote = computed(() => trading.getWatchData())

const tipFilters = ref();
const clearTipFilters = () => {
    initTipFilters();
}
const initTipFilters= () => {
    tipFilters.value = {
        global: { value: "", matchMode: FilterMatchMode.CONTAINS },
        type: { operator: FilterOperator.OR, constraints: [{ value: null, matchMode: FilterMatchMode.EQUALS }] },
    };
}
initTipFilters();

const tradingViewContainer = ref();
const sizeSwitchValue = ref(false);
const chartInitConditon = new ConditionVariable();
let chart:any;
let candlestickSeries:any;
let isChartInit = false;
let tradingQuoteIndex = 1;

const chartUpdateintervalID = setInterval(async ()=>{
  await chartInitConditon.wait();
  if(g_activeTableValue.value == tableData.data.tradingKey) {
    const data = trading.getWatchData();
    if (data != undefined) {
      if(testMode) {
        console.log("TradingTable candlestickSeries.update().")
      }
      candlestickSeries.update(data);
    }
  }
},tradingTableChartUpdateTime);

const tradingTipList = computed(() => Array.from(trading.tipMap.value.values()));

const tradingDataCode = computed(() => trading.tradingData.code);

onMounted( ()=> {


    const chartOptions:DeepPartial<TimeChartOptions> = {
        autoSize: true,
        layout: { textColor: 'white', background: { type: ColorType.Solid, color: '#222'} },
        grid: {
            vertLines: {
               visible: false,
            },
            horzLines: {
                visible: true,
                style: 4,
            },
        },
    };
    chart = createChart(tradingViewContainer.value,chartOptions);
    candlestickSeries = chart.addSeries(CandlestickSeries, {
        upColor: '#ff0000', downColor: '#00ff00', borderVisible: false,
        wickUpColor: '#ff0000', wickDownColor: '#00ff00',
    });
    chart.applyOptions({
        crosshair: {
            mode: 0, // CrosshairMode.Normal
        },
    });
    trading.getQuote((data) => {
      if(testMode) {
        console.log(data);
      }

      // let seriesData = data.reverse();
      candlestickSeries.setData(data);
      if(isChartInit) {
        chart.timeScale().fitContent();
        chartInitConditon.set();
      }
    }, QuoteType.Daily);
    // candlestickSeries.setData([
    //     { time: '2018-12-22', open: 75.16, high: 82.84, low: 36.16, close: 45.72 },....
    // ]);

    // PriceLine
    const tipList = trading.getPriceTip();
    if(testMode) {
      console.log("tradingTable onMount: tiplist");
      console.log(tipList);
    }
    for(const tip of tipList) {
      let color:string;
      let title:string;
      if(tip.type == TipType.PriceUpTip) {
        title = "U " + tip.detail;
        color = '#F56C6C';
      }
      else {
        title = "D " + tip.detail;
        color = '#409EFF';
      }
      const priceLine = {
        price: tip.target,
        color: color,
        lineWidth: 1,
        lineStyle: 3, // LineStyle.Dashed
        axisLabelVisible: true,
        title: title,
      }
      const line = candlestickSeries.createPriceLine(priceLine);
      chartPriceLineMap.set(tip.tipId,line);
    }


    chart.timeScale().fitContent();
    isChartInit = true;
    chartInitConditon.set();
});



watch(g_activeTableValue, (newValue) => {
  if (newValue == tableData.data.tradingKey) {
    console.log("g_activeTableValue watch"+tableData.data.tradingKey);
    chart.timeScale().fitContent();
  }

})

watch(tradingTableRefresh , (newValue) => {
  if(testMode) {
    console.log("watch() tradingTableRefresh: " + newValue)
  }

  if(g_activeTableValue.value == tableData.data.tradingKey){
    if(currentTip.type == TipType.PriceDownTip || currentTip.type == TipType.PriceUpTip) {
      const line = chartPriceLineMap.get(currentTip.tipId);
      if (line != undefined) {
        candlestickSeries.removePriceLine(line);
        chartPriceLineMap.delete(currentTip.tipId);
      }

      if(currentTip.active.value) {
        let color:string;
        let title:string;
        if(currentTip.type == TipType.PriceUpTip) {
          title = "U " + currentTip.detail;
          color = '#F56C6C';
        }
        else {
          title = "D " + currentTip.detail;
          color = '#409EFF';
        }
        const priceLine = {
          price: currentTip.target,
          color: color,
          lineWidth: 1,
          lineStyle: 3, // LineStyle.Dashed
          axisLabelVisible: true,
          title: title,
        }
        const newLine = candlestickSeries.createPriceLine(priceLine);
        chartPriceLineMap.set(currentTip.tipId,newLine);
      }
    }
  }


});

onUnmounted(() => {
  if(testMode) {
    console.log("TradingTable onUnmounted");
  }

  if (chart) {
    chart.remove();
    chart = null;
  }
  clearInterval(chartUpdateintervalID);
  if (trading.tipMap.value.size == 0) {
    if(!g_favorMap.has(trading.tradingKey) && !g_holdMap.has(trading.tradingKey)) {
      trading.setIsWatch(false);
    }
  }
})

function tipUpdate(tipId:string) {

  currentTip = trading.tipMap.value.get(tipId)!;
  currentTipStore.setCurrent(tipDrawerName, currentTip);
  tipDrawerDisplay.value = true;
  if(testMode) {
    console.log("tipUpdate(): " + tipId)
  }

}

function tipDelete(event:any, tipId:string) {
  currentTip = g_tipMap.get(tipId)!;
  tipConfirmPopup.require({
    target: event.target,
    message: "Are you sure delete?",
    icon: "pi pi-exclamation-triangle",
    group: "tip-table",

    rejectProps: {
      label: "Cancel",
      severity: "secondary",
      outlined: true
    },

    acceptProps: {
      label: "Delete",
      severity: 'danger'
    },

    accept: () => {
      currentTip.delete();
      currentTip.setActive(false);
      // trading.tipMap.delete(tipId);
      tradingTableRefresh.value++;
    }

  });

}



function addTip() {
  const tipId = "" + dayjs().valueOf();
  const startTime = dateNow;
  currentTip = new Tip({
    tipId,
    startTime,
    type: TipType.Undefine,
    tradingDataId: trading.tradingData.id,
    tradingDataName: trading.tradingData.name,
    tradingDataCode: trading.tradingData.code,
    detail: "",
    active: true,
    target: 0,
    targetBase: 0,
  }, false);
  currentTipStore.setCurrent(tipDrawerName, currentTip);
  tipDrawerDisplay.value = true;
}


function tradingViewRefresh() {
  chart.timeScale().fitContent();
}

function tradingViewQuoteExpand() {
  tradingQuoteIndex ++;
  trading.getQuote((data) => {
    if(testMode) {
      console.log(data);
    }

    candlestickSeries.setData(data);
    if(isChartInit) {
      chart.timeScale().fitContent();
      chartInitConditon.set();
    }
  }, QuoteType.Daily, tradingQuoteIndex);

}

function favorButtonOnClock() {
  if(isInFavorMap.value) {
    const favor = g_favorMap.get(tableData.data.tradingKey)!;
    favor.delete(g_currentUser.value);
  }
  else {
    const favor = new Favor(trading.tradingData);
    favor.store(g_currentUser.value);
  }
}


function holdButtonOnClock() {
  if(isInHoldMap.value) {
    const hold = g_holdMap.get(tableData.data.tradingKey)!;
    hold.delete(g_currentUser.value);
  }
  else {
    const hold = new Hold(trading.tradingData);
    hold.store(g_currentUser.value);
  }
}

</script>


<template>
  <div class="table-main">
    <div class="grid grid-cols-12 gap-4">


      <div class="col-span-12">
        <div class="card p-[2rem]">
          <div class="flex flex-row justify-between gap-1">
            <div class="flex flex-row place-items-center gap-4">
              <div class="text-2xl font-semibold">{{ `${data.title}（${tradingDataCode}）` }}</div>
              <Button :icon="isInFavorMap ?'pi pi-star-fill' :'pi pi-star'" severity="warn" rounded raised variant="text" aria-label="Favor" @click="favorButtonOnClock" />
              <Button :icon="isInHoldMap ? 'pi pi-bookmark-fill' :'pi pi-bookmark'" severity="danger" rounded raised variant="text" aria-label="Favor" @click="holdButtonOnClock" />
              <Button />
            </div>

            <Button severity="danger" icon="pi pi-times" @click="removeTab(g_activeTableValue)"></Button>

          </div>
        </div>
      </div>


      <div class="col-span-12">
        <div class="card">
          <div class="card-header justify-between gap-4">
            <i class="pi pi-chart-line mr-2" style="font-size: 1.7rem;"></i>
            <div class="flex flex-row gap-4 items-center center text-2xl">
              <div class="flex flex-row gap-1 ">
                <span class=" font-semibold">close:</span>
                <span :style="currentQuote?.pct_chg>0?'color: var(--p-red-500);': 'color: var(--p-green-500);'">{{currentQuote?.close}}</span>
              </div>
              <div class="flex flex-row gap-1">
                <span class=" font-semibold">ptc_chg:</span>
                <span :style="currentQuote?.pct_chg>0?'color: var(--p-red-500);': 'color: var(--p-green-500);'">{{`${currentQuote?.pct_chg} %`}}</span>
              </div>
              <div class="flex flex-row gap-1">
                <span class=" font-semibold">turn:</span>
                <span style="color: var(--text-color-secondary)">{{currentQuote?.turn}}</span>
              </div>
            </div>
            <div class="flex flex-row gap-4 items-center">
              <div class="flex flex-row gap-4">
                <Button severity="primary" icon="pi pi-plus-circle" @click="tradingViewQuoteExpand" class="col-start-6 col-span-1"/>
                <Button severity="primary" icon="pi pi-refresh" circle @click="tradingViewRefresh" class="col-span-1"/>
              </div>
              <div class="flex flex-row-reverse w-[8rem] place-items-center">
                <Tag :severity="sizeSwitchValue? 'secondary': 'success'" >Min</Tag>
                <ToggleSwitch v-model="sizeSwitchValue"/>
                <Tag :severity="sizeSwitchValue? 'success': 'secondary'">Max</Tag>
              </div>
            </div>
          </div>

          <div class="card-body">
            <div ref="tradingViewContainer" :class="sizeSwitchValue ? 'trading-view-container-max' : 'trading-view-container'"></div>
          </div>
        </div>
      </div>



      <div class="card mb-0! col-span-12 xl:col-span-4">
        <div class="card-header">
          <div class="title">????Note?????</div>
        </div>
        <div class="card-body"></div>
      </div>

      <div class="card mb-0! card-tip-alert col-span-12 xl:col-span-3" :key="tradingTableRefresh">
        <div class="card-header">
          <i class="pi pi-bell mr-2" style="font-size: 1.2rem; color: var(--p-red-500);"></i>
          <div class="title" style="color: #ff0000;">Alert :</div>
        </div>
        <div class="card-body">
          <div class="alert-panel" v-for="tip in trading.tipMap.value.values()" :index="tip.tipId"
          v-show="tip.isAlert.value" :key="tip.tipId">
            <tip-alert :tip="tip" type="box"></tip-alert>
          </div>
        </div>
      </div>

      <div class="card mb-0!  min-h-[30rem] col-span-12 xl:col-span-5" :key="tradingTableRefresh">
        <div class="card-header justify-between">
          <div class="flex flex-row items-center">
            <i class="pi pi-eye mr-2" style="font-size: 1.2rem"></i>
            <div class="title">Tips :</div>
            <Button class="mr-2" type="button" icon="pi pi-filter-slash" label="Clear" size="small" variant="outlined" @click="clearTipFilters" />
            <InputText v-model="tipFilters['global'].value" placeholder="Keyword Search" />
          </div>
          <Button severity="danger" icon="pi pi-plus" @click="addTip"/>
        </div>
        <div class="card-body">
          <DataTable :value="tradingTipList"  scrollable scrollHeight="30rem" table-style="min-width:30rem" v-model:filters="tipFilters" filterDisplay="menu" stripedRows :globalFilterFields="['detail', 'target_str']">
            <Column  field="type" header="Type" column-key="tipId" sortable :showFilterMatchModes="false">
              <template #body="{ data }">
                <Tag class="w-[6rem]!" :severity=" data.active.value ? tipElement[data.type as TipType].type : 'secondary'">{{tipElement[data.type as TipType]. title}}</Tag>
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
            <Column field="target_str" header="Target" column-key="tipId"/>
            <Column field="detail" header="Detail" column-key="tipId" class="max-w-[12rem]! truncate!">
              <template #body="{ data }">
                <div v-tooltip.bottom="{
                  value: data.detail,
                  showDelay: 1000,
                  hideDelay: 600,
                }">
                  <span>{{ data.detail }}</span>
                </div>
              </template>
            </Column>
            <Column field="targetMata.calc" header="Calc" sortable column-key="tipId">
              <template #body="slotProps">
                {{ slotProps.data.targetMata.calc.toFixed(2) }}
              </template>
            </Column>
            <Column field="targetMata.remain" header="Remain" sortable column-key="tipId">
              <template #body="slotProps">
                {{ slotProps.data.targetMata.remain.toFixed(2) }}
              </template>
            </Column>

            <Column header="Operations" column-key="tipId">
              <template #body="{ data }">
                <ConfirmPopup group="tip-table"></ConfirmPopup>
                <Button variant="text" severity="info" size="small" @click="tipUpdate(data.tipId)" icon="pi pi-pencil" label="Update"/>
                <Button variant="text" severity="danger" size="small" @click="tipDelete($event, data.tipId)" icon="pi pi-trash" label="Delete"/>
              </template>
            </Column>
          </DataTable>
        </div>
      </div>



    </div>
    <tip-drawer v-model="tipDrawerDisplay" v-model:refresh="tradingTableRefresh" :drawerName="tipDrawerName"/>
  </div>


</template>




<style scope>



.trading-view-container{
    width: 100%;
    height: 350px
}

.trading-view-container-max {
    width: 100%;
    height: 100vh;
}
















.alert-panel {
  margin: 5px;

  /* height: 100%; */
}



</style>
