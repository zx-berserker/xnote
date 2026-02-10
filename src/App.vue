<script setup lang="ts">
import { RouterView } from "vue-router";
import { dataInit } from "@/lib/util.data.common";
import { commonCronTaskInit, commonCronTaskRelease } from "./lib/util.lib.cron";
import { eventSourceInit, cronTaskEventSourceRelease } from "./lib/util.lib.eventsource";
import { onMounted, onUnmounted } from "vue";
import { g_hostName } from "./stores/globle";

g_hostName.value = window.location.hostname; // 用于获取当前主机名，用于事件源连接

dataInit();
eventSourceInit();
commonCronTaskInit();

function release() {
  commonCronTaskRelease();
  cronTaskEventSourceRelease();
}

onMounted(() => {
  window.addEventListener("beforeunload", release);
});

onUnmounted(() => {
  window.removeEventListener("beforeunload", release);
});
</script>

<template>
  <router-view />
</template>

<style scoped></style>
