<script lang="ts" setup>
import type { TypeString } from '@/lib/util.lib';
import DrawerBase from './DrawerBase.vue';
import { computed, ref, watch } from 'vue';
import dayjs from 'dayjs';
import api, { checkDBApiResSuccess, getDBApiResData } from "@/api/http.api";
import { g_basisData, g_basisDataCount, g_currentUser, g_limitData, g_limitDataCount, g_ratioUpDownData, g_ratioUpDownDataCount } from '@/stores/globle';
import { defaultLocalDataQueryLimit, testMode } from '@/stores/config';



const props = defineProps<{type:TypeString<'limit'|'basis'|'ratioUpDown'>|undefined}>()
const display = defineModel<boolean>();

const time = ref<string>(dayjs().format("YYYYMMDD"));
const limitUp = ref<number>(-1);
const limitDown = ref<number>(-1);

const lastBasis = computed(() => {
  return {
    time: g_basisData.value["time"].at(-1),
    if300: g_basisData.value["IF300"].at(-1),
    hs300: g_basisData.value["HS300"].at(-1),
    basis: g_basisData.value["基差"].at(-1),
  }
});


const if300 = ref<number>(-1);
const hs300 = ref<number>(-1);
const basis = computed(() => hs300.value! - if300.value!);
const dayBasis = computed(() => basis.value - lastBasis.value.basis);
const ifChg = computed(() => (if300.value! - lastBasis.value.if300) / lastBasis.value.if300 * 100);
const hsChg = computed(() => (hs300.value! - lastBasis.value.hs300) / lastBasis.value.hs300 * 100);
const chgBasis10 = computed(() => (hsChg.value - ifChg.value) * 10);

const ratioTextarea = ref('')
const ratioUpDownLabels =["上证","沪深300","深证","中证A50","创业","中证1000","科创","涨幅3","科创50"];
const ratioUpDownMap = new Map();
class RatioItem {
  up;
  down;
  ratio;
  label;
  constructor(label:string) {
    this.label = label;
    this.up = computed(() => {
      if(ratioTextarea.value.length == 0) {
        return -1;
      }
      const StartStr = this.label + 'up';
      const start = ratioTextarea.value.indexOf(StartStr);
      const begin = ratioTextarea.value.indexOf("(", start) + 1;
      const end = ratioTextarea.value.indexOf(")", begin);
      return parseInt(ratioTextarea.value.substring(begin, end))
    });
    this.down = computed(() => {
      if(ratioTextarea.value.length == 0) {
        return -1;
      }
      const StartStr = this.label + 'down';
      const start = ratioTextarea.value.indexOf(StartStr);
      const begin = ratioTextarea.value.indexOf("(", start) + 1;
      const end = ratioTextarea.value.indexOf(")", begin);
      return parseInt(ratioTextarea.value.substring(begin, end),10)
    });
    this.ratio = computed(() => this.up.value / (this.down.value + this.up.value));
  }
}
for(const label of ratioUpDownLabels) {
  ratioUpDownMap.set(label, new RatioItem(label))
}




type callback = (param:string) => void;
function confirmClick(warnCallback:callback) {
  let lastTime;
  switch (props.type) {
    case 'basis':
      lastTime = g_basisData.value["time"].at(-1);
      if (time.value == lastTime || if300.value == -1 || hs300.value == -1 ) {
        warnCallback('Input error!');
        return false;
      }
      break;
    case 'limit':
      lastTime = g_limitData.value["time"].at(-1);
      if ( limitUp.value == -1 || limitDown.value == -1 || time.value == lastTime ) {
        warnCallback('Input error!');
        return false;
      }
      break;
    case 'ratioUpDown':
      lastTime = g_ratioUpDownData.value["time"].at(-1);
      if(time.value == lastTime) {
        warnCallback('Input error!');
        return false
      }
      if(time.value == lastTime)
      for(const value of ratioUpDownMap.values()) {
        if(value.up.value == -1 || value.down.value == -1) {
          warnCallback('Input error!');
          return false;
        }
      }
      break;
  }
  return true;
}

function confirmAccept() {
  let apiData;
  switch (props.type) {
    case 'basis':
      apiData = api.addBasis({
        time: time.value,
        if300: if300.value?.toFixed(2),
        hs300: hs300.value?.toFixed(2),
        basis: basis.value.toFixed(2),
        dayBasis: dayBasis.value.toFixed(2),
        ifChg: ifChg.value.toFixed(5),
        hsChg: hsChg.value.toFixed(5),
        chgBasis10: chgBasis10.value.toFixed(2),
      });
      break;
    case 'limit':
      apiData = api.addLimit({
        time: time.value,
        up: limitUp.value,
        down: limitDown.value,
      });
      break;
    case 'ratioUpDown':
      apiData = api.addRatioUpDown({
        time: time.value,
        shUp: ratioUpDownMap.get("上证").up.value,
        shdown: ratioUpDownMap.get("上证").down.value,
        shRatio: ratioUpDownMap.get("上证").ratio.value.toFixed(5),
        szUp: ratioUpDownMap.get("深证").up.value,
        szdown: ratioUpDownMap.get("深证").down.value,
        szRatio: ratioUpDownMap.get("深证").ratio.value.toFixed(5),
        cyUp: ratioUpDownMap.get("创业").up.value,
        cydown: ratioUpDownMap.get("创业").down.value,
        cyRatio: ratioUpDownMap.get("创业").ratio.value.toFixed(5),
        kcUp: ratioUpDownMap.get("科创").up.value,
        kcdown: ratioUpDownMap.get("科创").down.value,
        kcRatio: ratioUpDownMap.get("科创").ratio.value.toFixed(5),
        kc50Up: ratioUpDownMap.get("科创50").up.value,
        kc50down: ratioUpDownMap.get("科创50").down.value,
        kc50Ratio: ratioUpDownMap.get("科创50").ratio.value.toFixed(5),
        hs300Up: ratioUpDownMap.get("沪深300").up.value,
        hs300down: ratioUpDownMap.get("沪深300").down.value,
        hs300Ratio: ratioUpDownMap.get("沪深300").ratio.value.toFixed(5),
        zza50Up: ratioUpDownMap.get("中证A50").up.value,
        zza50down: ratioUpDownMap.get("中证A50").down.value,
        zza50Ratio: ratioUpDownMap.get("中证A50").ratio.value.toFixed(5),
        zz100Up: ratioUpDownMap.get("中证1000").up.value,
        zz100down: ratioUpDownMap.get("中证1000").down.value,
        zz100Ratio: ratioUpDownMap.get("中证1000").ratio.value.toFixed(5),
        chg3Up: ratioUpDownMap.get("涨幅3").up.value,
        chg3down: ratioUpDownMap.get("涨幅3").down.value,
        chg3Ratio: ratioUpDownMap.get("涨幅3").ratio.value.toFixed(5),
      });
      break;
  }
  apiData?.then((res) => {
    console.log(res);
    if(checkDBApiResSuccess(res)) {
      let apiData;
      switch (props.type) {
        case 'basis':
          apiData = api.getBasisList({userId:g_currentUser.value, limit:defaultLocalDataQueryLimit});
          break;
        case 'limit':
          apiData = api.getLimitList({userId:g_currentUser.value, limit:defaultLocalDataQueryLimit});
          break;
        case 'ratioUpDown':
          apiData = api.getRatioUpDown({userId:g_currentUser.value, limit:defaultLocalDataQueryLimit})
          break;
      }
      apiData?.then((res)=>{
        switch (props.type) {
          case 'basis':
            g_basisData.value = getDBApiResData(res);
            g_basisDataCount.value ++;
            break;
          case 'limit':
            g_limitData.value = getDBApiResData(res);
            g_limitDataCount.value ++;
            break;
          case 'ratioUpDown':
            g_ratioUpDownData.value = getDBApiResData(res);
            g_ratioUpDownDataCount.value ++;
            break;
        }
      }).catch((err) => {
        // Todo
      });

    }
  }).catch((err) => {

    // Todo
  });

}

watch(display,(newVal, oldVal) => {
  if(newVal == true && oldVal == false) {
    time.value = dayjs().format("YYYYMMDD");
  }
});


function basisQueryOnClick() {
  const hs300ApiData = api.getRealtimeQuote({code:"000300", exchange:"1", invalid:false});
  const ifApiData = api.getRealtimeQuote({code:"IFM0", exchange:"220", invalid:false});
  hs300ApiData.then(res => {
    if(res.data.close) {
      hs300.value = res.data.close;
    }

  }).catch(err => {
    console.log(err)
  });
  ifApiData.then(res => {
    if(res.data.close) {
      if300.value = res.data.close;
    }

  }).catch(err => {
    console.log(err)
  });
}

</script>



<template>
  <drawer-base v-model="display" drawer-name="homeViewDrawer" :confirm-accept="confirmAccept" :confirm-click="confirmClick">
    <template #header>
      <div class="desription">
        <div v-if="props.type=='limit'" class="desription-header">帐跌停</div>
        <div v-if="props.type=='basis'" class="desription-header">基差IF300</div>
        <div v-if="props.type=='ratioUpDown'" class="desription-header">涨跌比</div>
      </div>
    </template>

    <template #default>
      <div class="desription flex justify-center!">
        <div v-if="props.type=='limit'" class="desription-body xl:w-[40rem]!">
          <div class="row h-[3.2rem]">
            <div class="item">
              <div class="lable">Time</div>
              <div class="value">
                <InputText class="border-none! bg-inherit! m-0! b-0! h-full!" v-model="time" ></InputText>
              </div>
            </div>
          </div>
          <div class="row h-[3.2rem]">
            <div class="item">
              <div class="lable">涨停</div>
              <div class="value">
                <InputNumber inputClass="border-none! bg-inherit! m-0! b-0! h-full!" v-model="limitUp" />
              </div>
            </div>
            <div class="item">
              <div class="lable">跌停</div>
              <div class="value">
                <InputNumber inputClass="border-none! bg-inherit! m-0! b-0! h-full!" v-model="limitDown" />
              </div>
            </div>
          </div>
        </div>

        <div v-if="props.type=='basis'" class="desription-body">
          <div class="row h-[3.2rem]">
            <div class="item">
              <div class="lable">Web Query</div>
              <div class="value">
                <Button icon="pi pi-arrow-circle-down" severity="info" @click="basisQueryOnClick"></Button>
              </div>
            </div>

          </div>
          <div class="row h-[3.2rem]">
            <div class="item">
              <div class="lable">Time</div>
              <div class="value">
                <InputText class="border-none! bg-inherit! m-0! b-0! h-full!" v-model="time" ></InputText>
              </div>
            </div>
            <div class="item">
              <div class="lable">IF300</div>
              <div class="value">
                <InputNumber inputClass="border-none! bg-inherit! m-0! b-0! h-full!" v-model="if300" :min-fraction-digits="2" :max-fraction-digits="2" />
              </div>
            </div>
            <div class="item">
              <div class="lable">HS300</div>
              <div class="value">
                <InputNumber inputClass="border-none! bg-inherit! m-0! b-0! h-full!" v-model="hs300" :min-fraction-digits="2" :max-fraction-digits="2" />
              </div>
            </div>
          </div>
          <div class="row h-[3.2rem]">
            <div class="item">
              <div class="lable">Last Time</div>
              <div class="value">
                <InputText class="border-none! bg-inherit! m-0! b-0! h-full!" v-model="lastBasis.time" disabled></InputText>
              </div>
            </div>
            <div class="item">
              <div class="lable">Last IF300</div>
              <div class="value">
                <InputNumber inputClass="border-none! bg-inherit! m-0! b-0! h-full!"  v-model="lastBasis.if300" :min-fraction-digits="2" :max-fraction-digits="2" disabled/>
              </div>
            </div>
            <div class="item">
              <div class="lable">Last HS300</div>
              <div class="value">
                <InputNumber inputClass="border-none! bg-inherit! m-0! b-0! h-full!"  v-model="lastBasis.hs300" :min-fraction-digits="2" :max-fraction-digits="2" disabled/>
              </div>
            </div>
          </div>
          <div class="row h-[3.2rem]">
            <div class="item">
              <div class="lable">基差</div>
              <div class="value">
                <InputNumber inputClass="border-none! bg-inherit! m-0! b-0! h-full!"  v-model="basis" :min-fraction-digits="2" :max-fraction-digits="5" disabled/>
              </div>
            </div>
            <div class="item">
              <div class="lable">日差</div>
              <div class="value">
                <InputNumber inputClass="border-none! bg-inherit! m-0! b-0! h-full!"  v-model="dayBasis" :min-fraction-digits="2" :max-fraction-digits="5" disabled/>
              </div>
            </div>
            <div class="item">
              <div class="lable">IF_CHG</div>
              <div class="value">
                <InputNumber inputClass="border-none! bg-inherit! m-0! b-0! h-full!"  v-model="ifChg" :min-fraction-digits="2" :max-fraction-digits="5" disabled/>
              </div>
            </div>
            <div class="item">
              <div class="lable">HS_CHG</div>
              <div class="value">
                <InputNumber inputClass="border-none! bg-inherit! m-0! b-0! h-full!"  v-model="hsChg" :min-fraction-digits="2" :max-fraction-digits="5" disabled/>
              </div>
            </div>
            <div class="item">
              <div class="lable">CHG差*10</div>
              <div class="value">
                <InputNumber inputClass="border-none! bg-inherit! m-0! b-0! h-full!"  v-model="chgBasis10" :min-fraction-digits="2" :max-fraction-digits="2" disabled/>
              </div>
            </div>
          </div>
        </div>

        <div v-if="props.type=='ratioUpDown'" class="grid grid-cols-12 gap-8 w-full">

          <div class="col-span-12 xl:col-span-2 h-full">
            <Textarea v-model="ratioTextarea" placeholder="Text" class="w-full! h-full!"/>
          </div>
          <div class="col-span-12 xl:col-span-10 h-full grid grid-cols-12 gap-8">
            <div class="col-span-12 desription-body">
              <div class="row h-[2rem]">
                <div class="item">
                  <div class="lable">Time</div>
                  <div class="value">
                    <InputText class="border-none! bg-inherit! m-0! b-0! h-full!" v-model="time" ></InputText>
                  </div>
                </div>
              </div>
            </div>
            <div v-for="(value, index) in ratioUpDownLabels" :key="index" class="col-span-12 xl:col-span-6 desription-body">
              <div class="row h-[2rem]">
                <div class="item">
                  <div v-tooltip.bottom="value + '涨'" class="lable">{{ value }}涨</div>
                  <div class="value">
                    <InputNumber inputClass="border-none! bg-inherit! m-0! b-0! h-full!"  v-model="ratioUpDownMap.get(value).up" disabled/>
                  </div>
                </div>
                <div class="item">
                  <div v-tooltip.bottom="value + '跌'" class="lable">{{ value }}跌</div>
                  <div class="value">
                    <InputNumber inputClass="border-none! bg-inherit! m-0! b-0! h-full!"  v-model="ratioUpDownMap.get(value).down" disabled/>
                  </div>
                </div>
                <div class="item">
                  <div v-tooltip.bottom="value + '比率'" class="lable">{{ value }}比率</div>
                  <div class="value">
                    <InputNumber inputClass="border-none! bg-inherit! m-0! b-0! h-full!"  v-model="ratioUpDownMap.get(value).ratio" :min-fraction-digits="2"  :max-fraction-digits="5" disabled/>
                  </div>
                </div>
              </div>
            </div>
          </div>


        </div>


      </div>

    </template>

  </drawer-base>

</template>



<style scope>

</style>
