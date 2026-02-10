<script lang="ts" setup>



const isDisplay = defineModel<boolean>();
const quote = defineModel("quote",{required: true})



</script>



<template>
  <div v-show="isDisplay">

  </div>
</template>



<style scope>

</style>
