<script lang="ts" setup name="TodoView">
import { g_indexTableName } from '@/stores/globle';
// import { serverUrl } from '@/stores/config';

// const url = serverUrl + "/api/v1/xnote/proxy/deepseek/";
// const url = serverUrl + "/api/v1/xnote/proxy/chat"; base_url="https://"

g_indexTableName.value = "AIDeepseek";
// console.log("AIDeepseekView url:", url);
</script>



<template>
  <iframe src="https://chat.deepseek.com/" style="width: 100%; height: 100%; min-height: 700px" frameborder="0"></iframe>
</template>



<style scope>

</style>
