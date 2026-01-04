<script setup lang="ts">
import { RouterView } from 'vue-router'
import { dataInit } from '@/lib/util.data.common';

dataInit();

</script>

<template>
  <component :is="$route.meta.layout || 'div'">
        <RouterView />
  </component>
</template>

<style></style>

