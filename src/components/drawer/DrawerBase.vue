<script lang="ts" setup name="Tip">
import { watch } from 'vue';
import Drawer from 'primevue/drawer';
import ConfirmDialog from 'primevue/confirmdialog';
import { useConfirm } from "primevue/useconfirm";
import { type IDrawerPropos } from './drawer';

const props = defineProps<IDrawerPropos>()
const drawerDisplay = defineModel<boolean>();

const drawerConfirm = useConfirm();
let is_new = true;
let is_accept_close = false;


function drawerAcceptClose() {
  is_accept_close = true;
  is_new = true;
  drawerDisplay.value = false;
}

const handleClose = () => {
  drawerConfirm.require({
    message: 'Are you sure to leave?',
    header: 'Warning',
    icon: 'pi pi-info-circle',
    position: "center",
    group: props.drawerName,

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
  drawerDisplay.value = false
}

function confirmDataCheckWarning(message:string) {
  drawerConfirm.require({
      message: message,
      header: 'Warning',
      icon: 'pi pi-info-circle',
      position: "center",
      group: props.drawerName,
      acceptProps: {
        label: 'OK',
      },
      rejectProps:{
        style:"display:none",
      }
    });
}

function confirmClick() {
  const ret = props.confirmClick(confirmDataCheckWarning);
  if (ret == false) {
    return
  }

  drawerConfirm.require({
    message: "Are you sure to Confirm?",
    header: 'Warning',
    icon: 'pi pi-info-circle',
    position: "center",
    group: props.drawerName,
    rejectProps: {
        label: 'Cancel',
        severity: 'secondary',
        outlined: true
    },
    acceptProps: {
        label: 'Confirm',
        severity: 'danger',
    },
    accept: () => {

      props.confirmAccept();
      drawerAcceptClose();
    },
    reject: () => {
    }
  });

}



watch(drawerDisplay, (newValue) => {
  if(newValue && is_new) {
    is_new = false;



    is_accept_close = false;
  }
  else {

    if (is_accept_close == false) {
      drawerDisplay.value = true
      handleClose();
    }
  }

})




</script>



<template>
  <ConfirmDialog :group="props.drawerName"></ConfirmDialog>
  <Drawer v-model:visible="drawerDisplay" :position="props.positon ? props.positon: 'bottom'" :class="props.class ? props.class : 'h-[25rem]!'">
    <template #header>
      <slot name="header">???header???</slot>
    </template>

    <template #default>
      <slot name="default">???default???</slot>
    </template>

    <template #footer>
      <div class="flex flex-row-reverse gap-4">
        <Button severity="danger"  label="Confirm" @click="confirmClick()"></Button>
        <Button severity="secondary" @click="cancelClick()" label="Cancel"></Button>
      </div>
    </template>

  </Drawer>


</template>



<style scope>


</style>
