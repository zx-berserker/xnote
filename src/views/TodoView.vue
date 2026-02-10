<script lang="ts" setup name="TodoView">
import { g_indexTableName, g_isWeekands } from '@/stores/globle';
import { computed, ref } from 'vue'
import { g_xQuantMessageCacheQueue } from '@/stores/globle';
import api from '@/api/http.api'
import type { UpdateQuotePeriodType } from '@/api/type';

g_indexTableName.value = "Todo";


const dailyTime = ref();

const limit = ref(1000);
const weeklyEndTime = ref();

const updateStartTime = ref();
const updateEndTime = ref();
const updateEndTimeInvalid = ref(false)
const updatePeriod = ref<UpdateQuotePeriodType>();
const updatePeriodInvalid = ref(false)

const UpdateQuotePeriodTypeList = ['DAILY', 'HOURLY', 'WEEKLY', 'MONTHLY']

function updateQuoteDailyOnClick() {
  const queryData = [
    {
      startTime: dailyTime.value,
      endTime: dailyTime.value,
      period: 'DAILY',
      limit: limit.value,
    },
    {
      startTime: dailyTime.value,
      endTime: dailyTime.value,
      period: 'HOURLY',
      limit: limit.value,
    },
  ]
  const apiDate = api.updateQuote(queryData);
  apiDate.then((res) => {
    // TODO
    console.log(res)
  }).catch((err) => {
    // TODO
    console.log(err)
  });
}

function updateQuoteWeeklyOnClick() {
  const endTime = parseInt(weeklyEndTime.value)
  const dailyStartTime = String(endTime-1)
  const weeklyStartTime = String(endTime-6)
  const queryData = [
    {
      startTime: dailyStartTime,
      endTime: weeklyEndTime.value,
      period: 'DAILY',
      limit: limit.value,
    },
    {
      startTime: dailyStartTime,
      endTime: weeklyEndTime.value,
      period: 'HOURLY',
      limit: limit.value,
    },
    {
      startTime: weeklyStartTime,
      endTime: weeklyEndTime.value,
      period: 'WEEKLY',
      limit: limit.value,
    },
  ]
  const apiDate = api.updateQuote(queryData);
  apiDate.then((res) => {
    // TODO
    console.log(res)
  }).catch((err) => {
    // TODO
    console.log(err)
  });
}

function updateOnClick() {
  const startTime = parseInt(updateStartTime.value)
  const endTime = parseInt(updateEndTime.value)
  if(endTime < startTime) {
    updateEndTimeInvalid.value = true;
    updateEndTime.value = null;
    return
  }
  updateEndTimeInvalid.value = false;
  if(!updatePeriod.value) {
    updatePeriodInvalid.value = true;
    return
  }
  updatePeriodInvalid.value = false;
  const queryData = [
    {
      startTime: updateStartTime.value,
      endTime: updateEndTime.value,
      period: updatePeriod.value,
      limit: limit.value,
    },
  ]
  const apiDate = api.updateQuote(queryData);
  apiDate.then((res) => {
    // TODO
    console.log(res)
  }).catch((err) => {
    // TODO
    console.log(err)
  });
}


</script>



<template>
<div class="table-main">
  <div class="grid grid-cols-12 gap-8">
    <div class="col-span-12">
      <div class="card h-[22rem]">
        <div class="card-header">
          <i class="pi pi-cloud-download mr-2" style="font-size: 1.2rem"></i>
          <div class="title">Update Quote</div>
        </div>

        <div class="card-body grid grid-cols-12 gap-4">
          <ul class="col-span-12 xl:col-span-7 flex flex-col">
            <li class="flex flex-row items-center justify-between h-[5rem] gap-4 py-2 border-b border-surface" v-show="!g_isWeekands">
              <span class="flex items-center font-bold text-xl">Update Work Day:</span>
              <FloatLabel variant="on">
                <DatePicker id="dailytime" v-model="dailyTime" updateModelType="string" dateFormat="yymmdd" showButtonBarshowIcon iconDisplay="input" placeholder="Date"/>
                <label for="dailytime">Daily Time</label>
              </FloatLabel>
              <FloatLabel variant="on">
                <InputNumber id="dailylimit" v-model="limit"></InputNumber>
                <label for="dailylimit">Limit</label>
              </FloatLabel>

              <Button label="Update" severity="danger" @click="updateQuoteDailyOnClick"></Button>
            </li>
            <li class="flex flex-row items-center justify-between h-[5rem] gap-4 py-2 border-b border-surface" v-show="g_isWeekands">
              <span class="flex items-center font-bold text-xl">Update Weekands:</span>
              <FloatLabel variant="on">
                <DatePicker id="weeklyendtime" v-model="weeklyEndTime" updateModelType="string" dateFormat="yymmdd" showButtonBarshowIcon iconDisplay="input" placeholder="Date"/>
                <label for="weeklyendtime">End Time</label>
              </FloatLabel>
              <FloatLabel variant="on">
                <InputNumber id="weelylimit" v-model="limit"></InputNumber>
                <label for="weelylimit">Limit</label>
              </FloatLabel>
              <Button label="Update" severity="danger" @click="updateQuoteWeeklyOnClick"></Button>
            </li>
            <li class="flex flex-row items-center justify-between h-[5rem] gap-4 py-2 border-b border-surface">
              <span class="flex items-center font-bold text-xl">Update:</span>
              <FloatLabel variant="on">
                <DatePicker id="updatestarttime" v-model="updateStartTime" updateModelType="string" dateFormat="yymmdd" showButtonBarshowIcon iconDisplay="input" placeholder="Date"/>
                <label for="updatestarttime">Start Time</label>
              </FloatLabel>
              <FloatLabel variant="on">
                <DatePicker id="updateendtime" :invalid="updateEndTimeInvalid"  v-model="updateEndTime" updateModelType="string" dateFormat="yymmdd" showButtonBarshowIcon iconDisplay="input" placeholder="Date"/>
                <label for="updateendtime">End Time</label>
              </FloatLabel>
              <FloatLabel variant="on">
                <InputNumber id="updatelimit" v-model="limit"></InputNumber>
                <label for="updatelimit">Limit</label>
              </FloatLabel>
              <FloatLabel variant="on">
                <Select id="period" :invalid="updatePeriodInvalid" class="min-w-[10rem]!" v-model="updatePeriod" :options="UpdateQuotePeriodTypeList">
                  <template #value="slotProps">
                    <div v-if="slotProps.value" class="flex items-center">
                      <Tag severity="info" class="w-[6rem]!">{{slotProps.value }}</Tag>
                    </div>
                  </template>
                  <template #option="slotProps">
                    <div class="flex items-center">
                      <Tag severity="info" class="w-[6rem]!">{{slotProps.option}}</Tag>
                    </div>
                  </template>
                </Select>
                <label for="period">Quite Period</label>
              </FloatLabel>
              <Button label="Update" severity="danger" @click="updateOnClick"></Button>
            </li>

          </ul>

          <div class="col-span-12 xl:col-span-5 h-full flex flex-col">
            <Fieldset class="h-full!" legend="XQuant Server Message" :key="g_xQuantMessageCacheQueue.tail">
                <p v-for="(value,index) in g_xQuantMessageCacheQueue.list" :key="index" class="m-0 text-sm">{{"xquant@message： " + value }}</p>
            </Fieldset>
          </div>




        </div>



      </div>
    </div>


  </div>
</div>
</template>



<style scope>

</style>
