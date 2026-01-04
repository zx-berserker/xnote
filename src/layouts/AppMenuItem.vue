<script lang="ts" setup>
import { type IMenu } from '@/layouts/menu'
import { testMode } from '@/stores/config'
import { g_activeTableValue, g_indexTableName } from '@/stores/globle'
import { useRoute } from 'vue-router'
import { useLayout } from './layout'
import { onBeforeMount, ref, watch } from 'vue'

const props = defineProps({
    item: {
        type: Object,
        default: () => ({})
    },
    index: {
        type: Number,
        default: 0
    },
    parentItemKey: {
        type: String,
        default: null
    }
});

const route = useRoute();
const { layoutState, setActiveMenuItem, toggleMenu } = useLayout();
const isActiveMenu = ref(false);
const itemKey = ref(null);

const handleOpen = (menu:IMenu) => {
  if(testMode) {
    console.log("handleOpen",menu.name);
  }
  if (g_activeTableValue.value !== "index") {
    g_activeTableValue.value = "index";
  }
  g_indexTableName.value = menu.name;
  // router.push(menu.url!);

}

watch(
    () => layoutState.activeMenuItem,
    (newVal) => {
        isActiveMenu.value = newVal === itemKey.value || newVal.startsWith(itemKey.value + '-');
    }
);

function itemClick(event, item:IMenu) {
    if(item.to) {
      handleOpen(item);
    }

    if ((item.to || item.url) && (layoutState.staticMenuMobileActive || layoutState.overlayMenuActive)) {
        toggleMenu();
    }

    const foundItemKey = item.subMenu ? (isActiveMenu.value ? props.parentItemKey : itemKey) : itemKey.value;
    setActiveMenuItem(foundItemKey);
}

onBeforeMount(() => {
    itemKey.value = props.parentItemKey ? props.parentItemKey + '-' + props.index : String(props.index);
    const activeItem = layoutState.activeMenuItem;

    isActiveMenu.value = activeItem === itemKey.value || activeItem ? activeItem.startsWith(itemKey.value + '-') : false;
});

function checkActiveRoute(item) {
    return route.path === item.to;
}
</script>



<template>
  <li :class="{ 'active-menuitem': isActiveMenu }">
    <a v-if="(!item.to || item.subMenu) && item.visible !== false" :href="item.url" @click="itemClick($event, item)" :class="item.class" :target="item.target" tabindex="0">
      <i :class="item.icon" class="layout-menuitem-icon"></i>
      <span class="layout-menuitem-text">{{ item.name }}</span>
      <i class="pi pi-fw pi-angle-down layout-submenu-toggler" v-if="item.subMenu"></i>
    </a>
    <router-link v-if="item.to && !item.subMenu && item.visible !== false" @click="itemClick($event, item)" :class="[item.class, { 'active-route': checkActiveRoute(item) }]" tabindex="0" :to="item.to">
      <i :class="item.icon" class="layout-menuitem-icon"></i>
      <span class="layout-menuitem-text">{{ item.name }}</span>
      <!-- <i class="pi pi-fw pi-angle-down layout-submenu-toggler" v-if="item.subMenu"></i> -->
    </router-link>
    <Transition v-if="item.subMenu && item.visible !== false" name="layout-submenu">
      <ul v-show="isActiveMenu" class="layout-submenu">
        <app-menu-item v-for="(child, i) in item.subMenu" :key="child" :index="i" :item="child" :parentItemKey="itemKey!"></app-menu-item>
      </ul>
    </Transition>
  </li>
</template>



<style scope>

</style>
