<script lang="ts" setup name="Tip">
import { tipElement } from '../utils/tip.alert';
import { ref, watch, computed } from 'vue';
import { testMode } from '@/stores/config';
import { TipType, Tip } from '@/lib/util.data.tip';
import  dayjs  from "dayjs";
import Drawer from 'primevue/drawer';
import Button from 'primevue/button';
import ConfirmDialog from 'primevue/confirmdialog';
import { useConfirm } from "primevue/useconfirm";
import Select from 'primevue/select';
import Tag from 'primevue/tag';
import DatePicker from 'primevue/datepicker';
import ToggleSwitch from 'primevue/toggleswitch';
import InputNumber from 'primevue/inputnumber';
import InputText from 'primevue/inputtext';
import { type ITipDrawerPropos } from './drawer';
import { useTipDrawerCurrentTipStore } from '@/stores/component';
import { g_tradingMap } from '@/stores/globle';
import { getTradingData, Trading, type TradingData } from '@/lib/util.data.trading';

const currentTipStore = useTipDrawerCurrentTipStore();
const tipDrawerDisplay = defineModel<boolean>({required:true});
const refresh = defineModel<number>("refresh",{required: true});
const drawerConfirm = useConfirm();
const propos = defineProps<ITipDrawerPropos>();
let is_new = true;
let is_accept_close = false;
const headerString = ref("");

const tipTypeArry = [];
for (const item of Object.values(tipElement)) {
  tipTypeArry.push(item.value);
}
if (testMode) {
  console.log(tipTypeArry)
}

function drawerAcceptClose() {
  is_accept_close = true;
  is_new = true;
  tipDrawerDisplay.value = false;
}

const handleClose = () => {
  drawerConfirm.require({
    message: 'Are you sure to leave?',
    header: 'Warning',
    icon: 'pi pi-info-circle',
    position: "center",
    group: propos.drawerName,

    rejectProps: {
        label: 'Cancel',
        severity: 'secondary',
        outlined: true
    },
    acceptProps: {
        label: 'OK',
    },
    accept: () => {
      drawerAcceptClose();

    },
    reject: () => {
      is_accept_close = false;
    }

  });

}

function cancelClick() {
  tipDrawerDisplay.value = false
}

function confirmClick() {
  if (type.value == TipType.Undefine) {
    drawerConfirm.require({
      message: "Tip Type is Undefine!",
      header: 'Warning',
      icon: 'pi pi-info-circle',
      position: "center",
      group: propos.drawerName,
      acceptProps: {
        label: 'OK',
      },
      rejectProps:{
        style:"display:none",
      }
    });
    return;
  }

  drawerConfirm.require({
    message: "Are your sure to save?",
    header: 'Warning',
    icon: 'pi pi-info-circle',
    position: "center",
    group: propos.drawerName,
    rejectProps: {
        label: 'Cancel',
        severity: 'secondary',
        outlined: true
    },
    acceptProps: {
        label: 'Save',
        severity: 'danger',
    },
    accept: () => {
      if (testMode) {
        console.log("confirmClick()")
        console.log(active.value);
      }
      if(tip.isStored) {
        let targetNumber = 0;
        if(type.value == TipType.TimeTip) {
          targetNumber = timeTipTarget.value;
        }
        else {
          targetNumber = target.value;
        }

        tip.update(
          {
            active: active.value,
            target: targetNumber,
            targetBase: targetBase.value,
            detail: detail.value,
            startTime: startTime!.value,
            type: type.value,
          }
        );
      }
      else {
        let targetNumber = 0;
        if (type.value == TipType.Undefine) {
          return;
        }
        if(type.value == TipType.TimeTip) {
          targetNumber = timeTipTarget.value;
        }
        else {
          targetNumber = target.value;
        }

        tip.store({
          type: type.value,
          active: active.value,
          target: targetNumber,
          targetBase: targetBase.value,
          detail: addTipDetail.value,
          startTime: startTime!.value,
        });
        if (!g_tradingMap.has(tip.tradingKey)) {
          getTradingData((tradingData:TradingData) => {
            const trading = new Trading(tip.tradingKey, tradingData);
            g_tradingMap.set(tip.tradingKey, trading);
          },tip.tradingDataId);
        }
      }
      refresh.value! ++;

      drawerAcceptClose();
    },
    reject: () => {
    }
  });

}

let tip:Tip;
const active = ref(false);
const target = ref(0);
const targetBase = ref(0);
const detail = ref("");
const startTime = ref();
const endTime = ref();
const timeTipTarget = computed(()=>{
  return dayjs.utc(endTime.value,"YYYY-MM-DD").valueOf()
})
const type = ref<TipType>(TipType.Undefine);
const tipId = ref("");
const detailStartTime = ref("");
const detailEndTime = ref("");
const detailInfo = ref("");
const detailPeriod = ref("");
const periodOptions = ref(["", "Day", "Week", "Month", "Hourly", "Quarter"]);

const addTipDetailComputed = computed(() => {
  let detailStr = ""
  if(detailStartTime.value.length>0 && detailEndTime.value.length>0 && detailInfo.value.length>0 && detailPeriod.value.length>0){
    detailStr = `[${detailStartTime.value}-${detailEndTime.value}] <${detailInfo.value}> (${detailPeriod.value})`;
    return detailStr;
  }
  if(detail.value !== "") {
    detailStr = detail.value
  }
  else if(type.value == TipType.PriceDownTip || type.value == TipType.PriceUpTip) {
    detailStr +=  "Target:" + target.value;
  }
  else if(type.value == TipType.TurnTip || type.value == TipType.VolumeTip) {
    detailStr += "Start Date:" + startTime.value +" Target:" + target.value
  }
  else if(type.value == TipType.TimeTip) {
    detailStr += "Start Date:" + startTime.value +" Target:" + endTime.value
  }
  return detailStr
})
const addTipDetail = ref("");
watch(tipDrawerDisplay, (newValue) => {
  if(newValue && is_new) {
    is_new = false;
    tip = currentTipStore.getCurrent(propos.drawerName);
    headerString.value = `${tip.tradingDataName} (${tip.tradingDataCode})`
    tipId.value = tip.tipId;
    type.value = tip.type;
    active.value = tip.active.value;
    target.value = tip.target;
    targetBase.value = tip.targetBase;
    detail.value = tip.detail;
    startTime.value = tip.startTime;
    const regex = /\[(?<startTime>.+)\-(?<endTime>.+)\] \<(?<info>.+)\> \((?<period>.+)\)/g;
    const res = regex.exec(detail.value);
    detailStartTime.value = res?.groups?.startTime || "";
    detailEndTime.value = res?.groups?.endTime || "";
    detailInfo.value = res?.groups?.info || "";
    detailPeriod.value = res?.groups?.period || "";
    addTipDetail.value = ""
    if(testMode) {
      console.log(tip.detail, detailStartTime.value, detailEndTime.value, detailInfo.value, detailPeriod.value, res?.groups?.startTime)
    }
    if(type.value == TipType.TimeTip) {
      endTime.value = dayjs(target.value).format("YYYY-MM-DD");
    }
    console.log("TipDrawer tipDrawerDisplay watch() active: " + tip.active.value);
    is_accept_close = false;
  }
  else {

    if (is_accept_close == false) {
      tipDrawerDisplay.value = true
      handleClose();
    }
  }

})

watch(addTipDetailComputed,(newValue, oldValue)=> {
  addTipDetail.value = newValue;
  if(oldValue!=="" && newValue!==oldValue && oldValue === detail.value) {
    detail.value = newValue;
  }
})


</script>



<template>
  <ConfirmDialog :group="propos.drawerName"></ConfirmDialog>
  <Drawer v-model:visible="tipDrawerDisplay" position="bottom" class="h-[30rem]!">
    <template #header>
      <div v-if="tip?.isStored == false" class="desription">
        <div class="desription-header">{{`Tip Add: ${headerString}`}}</div>
      </div>
      <div v-else class="desription">
        <div class="desription-header">{{`Tip Update: ${headerString}`}}</div>
      </div>
    </template>
    <template #default>

      <!-- <div v-if="tip?.isStored == false" class="desription"> -->
      <div class="desription">
        <div class="desription-body">
          <template v-if="tip?.isStored == false">
            <div class="row h-[3.2rem]">
              <div class="item">
                <div class="lable">Tip ID</div>
                <div class="value">{{tipId}}</div>
              </div>
            </div>
            <div class="row h-[3.2rem]">
              <div class="item">
                <div class="lable">Type</div>
                <div class="value">
                  <Select class="border-none! bg-inherit! m-0! b-0! h-full!" v-model="type" :options="tipTypeArry" :invalid="!type" placeholder="Tip Type" >
                    <template #value="slotProps">
                      <div v-if="slotProps.value" class="flex items-center">
                        <Tag :severity="tipElement[slotProps.value].type" class="w-[6rem]!">{{tipElement[slotProps.value].title}}</Tag>
                      </div>
                    </template>
                    <template #option="slotProps">
                      <div class="flex items-center">
                        <Tag :severity="tipElement[slotProps.option].type" class="w-[6rem]!">{{tipElement[slotProps.option].title}}</Tag>
                      </div>
                    </template>
                  </Select>
                </div>
              </div>
              <div class="item">
                <div class="lable">Active</div>
                <div class="value">
                  <ToggleSwitch v-model="active">
                      <template #handle="{ checked }">
                          <i :class="['!text-xs pi', { 'pi-check': checked, 'pi-times': !checked }]" />
                      </template>
                  </ToggleSwitch>
                </div>
              </div>
              <div class="item">
                <div class="lable">Target</div>
                <div v-if="type!=TipType.TimeTip" class="value">
                  <InputNumber inputClass="border-none! bg-inherit! m-0! b-0! h-full!" v-model="target" :minFractionDigits="2" :maxFractionDigits="5" />
                </div>
                <div v-else class="value">
                  <InputNumber inputClass="border-none! bg-inherit! m-0! b-0! h-full!" v-model="timeTipTarget" disabled />
                </div>
              </div>
              <div class="item">
                <div class="lable">Target Base</div>
                <div class="value">
                  <InputNumber inputClass="border-none! bg-inherit! m-0! b-0! h-full!" v-model="targetBase" :minFractionDigits="2" :maxFractionDigits="5" />
                </div>
              </div>
            </div>

            <div class="row h-[3.2rem]">
              <div class="item">
                <div class="lable">Start Date</div>
                <div class="value">
                  <DatePicker inputClass="border-none! bg-inherit! m-0! b-0! h-full!" v-model="startTime" updateModelType="string" dateFormat="yy-mm-dd" showButtonBarshowIcon iconDisplay="input" placeholder="Date"/>
                </div>
              </div>
              <div v-if="type==TipType.TimeTip" class="item">
                <div class="lable">End Date</div>
                <div class="value">
                  <DatePicker inputClass="border-none! bg-inherit! m-0! b-0! h-full!" v-model="endTime" updateModelType="string" dateFormat="yy-mm-dd" showButtonBarshowIcon iconDisplay="input" placeholder="Date"/>
                </div>
              </div>
            </div>

            <div class="row h-[3.2rem]">
              <div class="item w-full">
                <div class="lable">Detail</div>
                <div class="value w-full">
                  <InputText class="border-none! bg-inherit! m-0! b-0! h-full!" type="text" v-model="addTipDetail" fluid />
                </div>
              </div>
            </div>
          </template>
          <template v-else>
            <div class="row h-[3.2rem]">
              <div class="item">
                <div class="lable">Tip ID</div>
                <div class="value">{{tipId}}</div>
              </div>
              <div class="item">
                <div class="lable">Type</div>
                <div class="value">
                  <Select class="border-none! bg-inherit! m-0! b-0! h-full!" v-model="type" :options="tipTypeArry" :invalid="!type" placeholder="Tip Type" >
                    <template #value="slotProps">
                      <div v-if="slotProps.value" class="flex items-center">
                        <Tag :severity="tipElement[slotProps.value].type" class="w-[6rem]!">{{tipElement[slotProps.value].title}}</Tag>
                      </div>
                    </template>
                    <template #option="slotProps">
                      <div class="flex items-center">
                        <Tag :severity="tipElement[slotProps.option].type" class="w-[6rem]!">{{tipElement[slotProps.option].title}}</Tag>
                      </div>
                    </template>
                  </Select>
                </div>
              </div>
            </div>

            <div class="row h-[3.2rem]">
              <div class="item">
                <div class="lable">Active</div>
                <div class="value">
                  <ToggleSwitch v-model="active">
                      <template #handle="{ checked }">
                          <i :class="['!text-xs pi', { 'pi-check': checked, 'pi-times': !checked }]" />
                      </template>
                  </ToggleSwitch>
                </div>
              </div>
              <div class="item">
                <div class="lable">Target</div>
                <div v-if="type!=TipType.TimeTip" class="value">
                  <InputNumber inputClass="border-none! bg-inherit! m-0! b-0! h-full!" v-model="target" :minFractionDigits="2" :maxFractionDigits="5" />
                </div>
                <div v-else class="value">
                  <InputNumber inputClass="border-none! bg-inherit! m-0! b-0! h-full!" v-model="timeTipTarget" disabled />
                </div>
              </div>
              <div class="item">
                <div class="lable">Target Base</div>
                <div class="value">
                  <InputNumber inputClass="border-none! bg-inherit! m-0! b-0! h-full!" v-model="targetBase" :minFractionDigits="2" :maxFractionDigits="5" />
                </div>
              </div>
              <div class="item">
                <div class="lable">Start Date</div>
                <div class="value">
                  <DatePicker inputClass="border-none! bg-inherit! m-0! b-0! h-full!" v-model="startTime" updateModelType="string" dateFormat="yy-mm-dd" showButtonBarshowIcon iconDisplay="input" placeholder="Date"/>
                </div>
              </div>
              <div v-if="type==TipType.TimeTip" class="item">
                <div class="lable">End Date</div>
                <div class="value">
                  <DatePicker inputClass="border-none! bg-inherit! m-0! b-0! h-full!" v-model="endTime" updateModelType="string" dateFormat="yy-mm-dd" showButtonBarshowIcon iconDisplay="input" placeholder="Date"/>
                </div>
              </div>
            </div>

            <div class="row h-[3.2rem]">
              <div class="item w-full">
                <div class="lable">Detail</div>
                <div class="value w-full">
                  <InputText class="border-none! bg-inherit! m-0! b-0! h-full!" type="text" v-model="detail" fluid />
                </div>
              </div>
            </div>
          </template>
          <div class="row h-[3.2rem]">
            <div class="item w-full">
              <div class="lable">Detail StartTime</div>
              <div class="value">
                <DatePicker inputClass="border-none! bg-inherit! m-0! b-0! h-full!" v-model="detailStartTime" updateModelType="string" dateFormat="yymmdd" showButtonBarshowIcon iconDisplay="input" placeholder="Date"/>
              </div>
            </div>
            <div class="item w-full">
              <div class="lable">Detail EndTime</div>
              <div class="value">
                <DatePicker inputClass="border-none! bg-inherit! m-0! b-0! h-full!" v-model="detailEndTime" updateModelType="string" dateFormat="yymmdd" showButtonBarshowIcon iconDisplay="input" placeholder="Date"/>
              </div>
            </div>
            <div class="item w-full">
              <div class="lable">Detail Info</div>
              <div class="value">
                <InputText class="border-none! bg-inherit! m-0! b-0! h-full!" type="text" v-model="detailInfo" placeholder="Mode | Other"/>
              </div>
            </div>
            <div class="item w-full">
              <div class="lable">Detail Period</div>
              <div class="value">
                <Select v-model="detailPeriod" :options="periodOptions" class="border-none! bg-inherit! m-0! b-0! h-full!"></Select>
              </div>
            </div>
          </div>

        </div>
      </div>

    </template>

    <template #footer>
      <div class="flex flex-row-reverse gap-4">
        <Button severity="danger"  label="Save" @click="confirmClick()"></Button>
        <Button severity="secondary" @click="cancelClick()" label="Cancel"></Button>
      </div>
    </template>

  </Drawer>


</template>



<style scope>


</style>
