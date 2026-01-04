<script setup lang="ts">
import { RouterView } from 'vue-router'
import { dataInit } from '@/lib/util.data.common';

dataInit();

</script>

<template>
    <router-view/>
</template>

<style scoped></style>

