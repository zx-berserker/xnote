<script lang="ts" setup name="NoteTable">
import { onMounted, onUnmounted, toRefs } from 'vue';
const data1 = defineProps(["data"]);

// let {data, ref_dat} = data1.data;
// console.log( data)
// console.log(ref_dat)

onMounted(() => {
    console.log("$onMounted NoteTable$ " + data1);
})

onUnmounted(() => {
    console.log("$$$$$$onUnMounted NoteTable$ " + data1);
})
</script>



<template>
    <h1>??????????NoteTbale?????????</h1>
    <h2>{{data.ref_dat}}</h2>

</template>



<style scope>

</style>
