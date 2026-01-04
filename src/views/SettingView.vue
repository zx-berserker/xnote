<script lang="ts" setup name="SettingView">
import { ref } from 'vue';
import InputNumber from 'primevue/inputnumber';
import { g_indexTableName } from '@/stores/globle';


g_indexTableName.value = "Setting";

const len = ref(1);

</script>



<template>
<div class="table-main">
  <h1>????????????????????????SettingView???????????????</h1>
  <div style="width: 10rem; height: 1rem; background-color:blue;">10rem</div>

  <InputNumber v-model="len" inputId="integeronly" :minFractionDigits="2" fluid />
  <div :style="{width: ''+len+'rem', background:'aqua'}">length</div>

  <div>
    <span>{{'fa-light fa-cloud'}}</span>
    <i class="fa-light fa-cloud"></i>
    <i class="fa-regular fa-cloud"></i>
    <i class="fa fa-cloud"></i>
    <i class='pi pi-moon'></i>
  </div>

</div>
</template>



<style scope>

</style>
