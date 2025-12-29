<script lang="ts" setup>

import AppMenu from '@/layouts/AppMenu.vue';
import AppTopBar from './AppTopBar.vue';
import { ref, computed, watch, onUnmounted } from 'vue';
import { g_activeTableValue, g_indexTableName, g_tables } from "@/stores/globle";
import { Table } from '@/components/table/table';
import { useTablesStore } from '@/stores/table';
import { dataInit } from '@/lib/util.data.common';

import { useLayout } from './layout';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import TabPanels from 'primevue/tabpanels';
import TabPanel from 'primevue/tabpanel';
import Message from 'primevue/message';
import Tag from 'primevue/tag';



const { layoutConfig, layoutState, isSidebarActive} = useLayout();
const outsideClickListener = ref(null);

dataInit();

const tables = Array<Table>();
const tableStore = useTablesStore()

for(const table of tableStore.tables) {
  tables.push(new Table({
    id:table.id,
    name:table.name,
    type:table.type,
    data:table.data,
  }));
}
tableStore.replace(tables);
// g_tables.value = tables;

watch(isSidebarActive, (newVal) => {
    if (newVal) {
        bindOutsideClickListener();
    } else {
        unbindOutsideClickListener();
    }
});

const containerClass = computed(() => {
    return {
        'layout-overlay': layoutConfig.menuMode === 'overlay',
        'layout-static': layoutConfig.menuMode === 'static',
        'layout-static-inactive': layoutState.staticMenuDesktopInactive && layoutConfig.menuMode === 'static',
        'layout-overlay-active': layoutState.overlayMenuActive,
        'layout-mobile-active': layoutState.staticMenuMobileActive
    };
});

function bindOutsideClickListener() {
    if (!outsideClickListener.value) {
        outsideClickListener.value = (event:any) => {
            if (isOutsideClicked(event)) {
                layoutState.overlayMenuActive = false;
                layoutState.staticMenuMobileActive = false;
                layoutState.menuHoverActive = false;
            }
        };
        document.addEventListener('click', outsideClickListener.value);
    }
}

function unbindOutsideClickListener() {
    if (outsideClickListener.value) {
        document.removeEventListener('click', outsideClickListener.value);
        outsideClickListener.value = null;
    }
}

function isOutsideClicked(event:any) {
    const sidebarEl = document.querySelector('.layout-sidebar');
    const topbarEl = document.querySelector('.layout-menu-button');

    return !(sidebarEl!.isSameNode(event.target) || sidebarEl!.contains(event.target) || topbarEl!.isSameNode(event.target) || topbarEl!.contains(event.target));
}

</script>



<template>
  <div class="layout-wrapper" :class="containerClass">

    <div class="layout-sidebar">
      <app-menu />
    </div>

    <div class="layout-topbar-container">
      <app-top-bar />
    </div>

    <div class="layout-main-container">
      <div class="layout-main">
        <Tabs v-model:value="g_activeTableValue" class="mb-0! pb-0! flex-auto! min-h-full!">
          <TabList :key="g_activeTableValue">
            <Tab value="index" as="div">
              <span>{{ g_indexTableName }}</span>
            </Tab>
            <Tab v-for="item in tableStore.g_tables" :key="item.id" :value="item.id">
              <span>{{ item.name }}</span>
            </Tab>
          </TabList>
          <TabPanels :key="g_activeTableValue" class="p-0! h-full!" >
            <TabPanel value="index" class="h-full! flex">
              <slot />
            </TabPanel>
            <TabPanel v-for="item in tableStore.g_tables" :key="item.id" :value="item.id" class="h-full! flex">
              <component :is="item.component" :data="item.data" :key="item.refresh"/>
            </TabPanel>

          </TabPanels>
        </Tabs>

      </div>
      <!-- <div class="layout-footer"></div> -->
    </div>

    <div v-show="false">
      <Tag></Tag>
      <Message></Message>
    </div>
    <div class="layout-mask animate-fadein"></div>

  </div>
</template>



<style scoped>

</style>
