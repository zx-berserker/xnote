<script lang="ts" setup name="">
import { Tip, TipType } from '@/lib/util.data.tip';
import { tipElement } from './tip.alert';
import { ref } from 'vue';

interface IProprsData {
  tip?:Tip;
  class?:string;
  tipType?:TipType;
}

const props = defineProps<IProprsData>();

const isTip = ref(props.tip !== undefined)

</script>



<template>
  <template v-if="isTip">
    <Tag :class="props.class? props.class : 'w-[6rem]!'" :severity="props.tip!.active.value ? tipElement[props.tip!.type as TipType].type : 'secondary'">{{tipElement[props.tip!.type as TipType].title}}</Tag>
  </template>
  <template v-else>
    <Tag :class="props.class? props.class : 'w-[6rem]!'" :severity="tipElement[ props.tipType!].type">{{tipElement[props.tipType!].title}}</Tag>
  </template>

</template>



<style scope>

</style>
