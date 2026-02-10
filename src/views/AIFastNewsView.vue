<script lang="ts" setup name="TodoView">
import { g_indexTableName } from '@/stores/globle';


const hostName = window.location.hostname;
let srcUrl = "";


if( hostName == '127.0.0.1' || hostName == 'localhost') {
  srcUrl = "http://127.0.0.1/chat/c8hEMsP6EKCvAMTK";
}
else {
  srcUrl = "http://" + hostName + ":8080/chat/c8hEMsP6EKCvAMTK";
}



g_indexTableName.value = "AIFastNews";
</script>



<template>
  <div class="table-main">
    <div class="card h-full w-full p-[1rem]">
      <iframe
       :src="srcUrl"
       style="width: 100%; height: 100%; min-height: 700px"
       frameborder="0">
      </iframe>
    </div>
  </div>
</template>



<style scope>

</style>
