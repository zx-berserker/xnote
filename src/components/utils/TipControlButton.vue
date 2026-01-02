<script lang="ts" setup>
import { g_tipMap, Tip, TipType } from '@/lib/util.data.tip';
import { isTradingData, type TradingData } from '@/lib/util.data.trading';
import type { TypeString } from '@/lib/util.lib';
import dayjs from 'dayjs';
import { useConfirm } from 'primevue/useconfirm';
import { ref } from 'vue';
import { useTipDrawerCurrentTipStore } from '@/stores/component';

const currentTipStore = useTipDrawerCurrentTipStore();
const tipDrawerDisplay = defineModel<boolean>("tipDrawerDisplay");
const refresh = defineModel<number>("refresh",{required:true});
const tipConfirmPopup = useConfirm();


interface IPropsData {
  type: TypeString<"add" | "update" | "delete" | "group">;
  size?: TypeString<"small" | "larger">;
  useLabel?: boolean;
  value: string | Tip | TradingData;
}
const props= defineProps<IPropsData>();
const ConfirmNameBase = "TipControlDelete";



function getCurrentTip():Tip {

  if(typeof props.value === "string") {
    return g_tipMap.get(props.value)!;
  }
  else if(isTradingData(props.value)){
    const tipId = "" + dayjs().valueOf();
    const startTime = dayjs().format("YYYY-MM-DD");;
    const tip = new Tip({
      tipId,
      startTime,
      type: TipType.Undefine,
      tradingDataId: props.value.id,
      tradingDataName: props.value.name,
      detail: "",
      active: true,
      target: 0,
    }, false);
    return tip;
  }
  else {
    return g_tipMap.get(props.value.tipId)!;

  }

}

function addOnClick() {
  const currentTip = getCurrentTip();
  currentTipStore.setCurrent(currentTip);
  tipDrawerDisplay.value = true;
}

function deleteOnClick(event:any) {

  const currentTip = getCurrentTip();
  tipConfirmPopup.require({
    target: event.target,
    message: "Are you sure delete?",
    icon: "pi pi-exclamation-triangle",
    group:  ConfirmNameBase,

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
      currentTip.setActive(false);
      currentTip.delete();
      refresh.value ++;
    }

  });

}


function updateOnClick() {
  const currentTip = getCurrentTip();
  currentTipStore.setCurrent(currentTip);
  tipDrawerDisplay.value = true;
}

</script>



<template>
  <template v-if="props.type === 'update'">
    <Button :size="props.size" severity="info" variant="text" icon="pi pi-pencil" :label="props.useLabel?'Update': ''" @click="updateOnClick"></Button>
  </template>
  <template v-if="props.type === 'delete'">
    <ConfirmPopup :group="ConfirmNameBase"></ConfirmPopup>
    <Button :size="props.size" severity="danger" variant="text" icon="pi pi-trash" :label="props.useLabel?'Delete': ''" @click="deleteOnClick($event)"></Button>
  </template>
  <template v-if="props.type === 'add'">
    <Button  :size="props.size" severity="danger" variant="text" icon="pi pi-plus" :label="props.useLabel?'Add': ''" @click="addOnClick"></Button>
  </template>
  <template v-if="props.type === 'group'">
    <ConfirmPopup :group="ConfirmNameBase"></ConfirmPopup>
    <Button :size="props.size" severity="info" variant="text" icon="pi pi-pencil" :label="props.useLabel?'Update': ''" @click="updateOnClick"></Button>
    <Button :size="props.size" severity="danger" variant="text" icon="pi pi-trash" :label="props.useLabel?'Delete': ''" @click="deleteOnClick($event)"></Button>
  </template>




</template>



<style scope>

</style>
