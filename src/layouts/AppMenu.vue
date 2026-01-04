<script lang="ts" setup name="AppMenu">
import { menus } from '@/layouts/menu'
import AppMenuItem from './AppMenuItem.vue'

</script>

<template>
    <div class="flex flex-row items-center justify-center">
        <h1 style="margin: 10px;" v-show="true">XNote</h1>
    </div>
    <div class="layout-menu">
      <ul>
        <li  v-for="(menu, i) in menus" :key="menu.name">
          <app-menu-item :item="menu" :index="i" :parent-item-key="'0'"></app-menu-item>
        </li>
      </ul>
    </div>

</template>


<style>


.menu-header {
    display: flex;
    height: 80px;
    flex-direction: column;
    /* 垂直居底 */
    align-items: center;
    justify-content: center;
}

</style>
