<script lang="ts" setup>
import { useLayout } from '@/layouts/layout';
import { onMounted, ref, watch } from 'vue';
import { g_localDataInitCondiction, g_limitData, g_basisData, g_ratioUpDownData, g_limitDataCount, g_basisDataCount, g_ratioUpDownDataCount, g_indexTableName } from '@/stores/globle';
import Fluid from 'primevue/fluid';
import type { TypeString } from '@/lib/util.lib';
import HomeViewDrawer from '@/components/drawer/HomeViewDrawer.vue';

const { getPrimary, getSurface, isDarkTheme } = useLayout();
const lineOptions = ref(null);
const chartLimitData = ref(null);
const chartBasisData = ref(null);
const chartRatioUpDownData = ref(null);
const drawerDispaly = ref(false)
const drawerType = ref<string>();
const drawerClass = ref('');
g_indexTableName.value = "Home";

onMounted(() => {
  setOptions();
});

async function setOptions() {
  await g_localDataInitCondiction.value.wait();
  const documentStyle = getComputedStyle(document.documentElement);
  const textColor = documentStyle.getPropertyValue('--text-color');
  const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary');
  const surfaceBorder = documentStyle.getPropertyValue('--surface-border');

  chartLimitData.value = {
    labels: g_limitData.value["time"],
    datasets: [
        {
            label: 'Up',
            data: g_limitData.value["up"],
            fill: false,
            backgroundColor: documentStyle.getPropertyValue('--p-red-500'),
            borderColor: documentStyle.getPropertyValue('--p-red-500'),
            tension: 0,
            borderWidth: 2,
        },
        {
            label: 'Down',
            data: g_limitData.value["down"],
            fill: false,
            backgroundColor: documentStyle.getPropertyValue('--p-green-500'),
            borderColor: documentStyle.getPropertyValue('--p-green-500'),
            tension: 0,
            borderWidth: 2,
        }
    ]
  };

  chartBasisData.value = {
    labels: g_basisData.value["time"],
    datasets: [
        {
            label: '基差',
            data: g_basisData.value["基差"],
            fill: false,
            backgroundColor: documentStyle.getPropertyValue('--p-emerald-500'),
            borderColor: documentStyle.getPropertyValue('--p-emerald-500'),
            tension: 0,
            borderWidth: 2,
        },
        {
            label: 'CHG差*10',
            data: g_basisData.value["CHG差*10"],
            fill: false,
            backgroundColor: documentStyle.getPropertyValue('--p-yellow-500'),
            borderColor: documentStyle.getPropertyValue('--p-yellow-500'),
            tension: 0,
            borderWidth: 2,
        }
    ]
  };

  const ratioUpDownLabels =["上证","沪深300","深证","中证A50","创业","科创","中证1000","科创50","涨幅±3"];
  const colors = ["--p-emerald-500","--p-lime-500","--p-red-500","--p-yellow-500","--p-teal-500","--p-sky-500","--p-indigo-500","--p-slate-500","--p-fuchsia-500"]
  const ratioUpDownDatasets = [];
  for( const index in ratioUpDownLabels) {
      ratioUpDownDatasets.push({
        label: ratioUpDownLabels[index],
        data: g_ratioUpDownData.value[ratioUpDownLabels[index]],
        fill: false,
        tension: 0,
        backgroundColor: documentStyle.getPropertyValue(colors[index]!),
        borderColor: documentStyle.getPropertyValue(colors[index]!),
        borderWidth: 1,
      })
  }

  chartRatioUpDownData.value = {
    labels: g_ratioUpDownData.value["time"],
    datasets: ratioUpDownDatasets
  };



  lineOptions.value = {
      stacked: false,
      maintainAspectRatio: false,
      aspectRatio: 0.6,
      plugins: {
          legend: {
              labels: {
                  fontColor: textColor
              }
          }
      },
      scales: {
          x: {
              ticks: {
                  color: textColorSecondary
              },
              grid: {
                  color: surfaceBorder,
                  drawBorder: false
              }
          },
          y: {
              ticks: {
                  color: textColorSecondary
              },
              grid: {
                  color: surfaceBorder,
                  drawBorder: false
              }
          }
      }
  };

}

watch(
    [getPrimary, getSurface, isDarkTheme, g_limitDataCount, g_basisDataCount, g_ratioUpDownDataCount],
    () => {
        setOptions();
    },
    { immediate: true }
);


function drawerButtonOnClick(type:TypeString<'limit'|'basis'|'ratioUpDown'>) {
  switch(type) {
    case 'basis':
      drawerType.value = 'basis';
      drawerClass.value = 'h-[25rem]!';
      break;
    case 'limit':
      drawerType.value = 'limit';
      drawerClass.value = 'h-[25rem]!';
      break;
    case 'ratioUpDown':
      drawerType.value = 'ratioUpDown';
      drawerClass.value = "h-[40rem]!"
      break;
  }
  drawerDispaly.value = true;
}

</script>



<template>
  <div class="table-main">
    <div class="grid grid-cols-12 gap-4">
      <div class="col-span-12 xl:col-span-6">
        <div class="card">
          <div class="card-header">
            <i class="pi pi-chart-bar mr-2" style="font-size: 1.2rem;"></i>
            <div class="title mr-4">帐跌停</div>
            <Button icon="pi pi-plus" severity="danger" size="small" @click="drawerButtonOnClick('limit')"></Button>
          </div>
          <div class="card-body">
            <Chart class="h-[20rem]" type="line" :data="chartLimitData" :options="lineOptions" ></Chart>
          </div>
        </div>
      </div>
      <div class="col-span-12 xl:col-span-6">
        <div class="card">
          <div class="card-header">
            <i class="pi pi-chart-bar mr-2" style="font-size: 1.2rem;"></i>
            <div class="title  mr-4">基差IF300</div>
            <Button icon="pi pi-plus" severity="danger" size="small" @click="drawerButtonOnClick('basis')"></Button>
          </div>
          <div class="card-body">
            <Chart class="h-[20rem]" type="line" :data="chartBasisData" :options="lineOptions" ></Chart>
          </div>
        </div>
      </div>

      <div class="col-span-12">
        <div class="card">
          <div class="card-header">
            <i class="pi pi-chart-bar mr-2" style="font-size: 1.2rem;"></i>
            <div class="title mr-4">涨跌比</div>
            <Button icon="pi pi-plus" severity="danger" size="small" @click="drawerButtonOnClick('ratioUpDown')"></Button>
          </div>
          <div class="card-body">
            <Chart class="h-[45rem]" type="line" :data="chartRatioUpDownData" :options="lineOptions" ></Chart>
          </div>
        </div>
      </div>

      <div class="col-span-12">
        <div class="card p-[1rem] overflow-hidden h-[100vh]">
          <iframe src="https://quote.eastmoney.com/stockhotmap/" style="width: 100%; height: 100%; border: none;"></iframe>
        </div>
      </div>

    </div>
  </div>
  <home-view-drawer v-model="drawerDispaly" :type="drawerType" :class="drawerClass"></home-view-drawer>
</template>



<style scope>

</style>
