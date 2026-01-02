<script lang="ts" setup name="AppMenu">
import { menus, type IMenu } from '@/layouts/menu'
import { testMode } from '@/stores/config'
import { g_activeTableValue, g_indexTableName } from '@/stores/globle'
import { useRouter } from 'vue-router'

const router = useRouter()

// const isCollapse = ref(false)

const handleOpen = (menu:IMenu) => {
  if(testMode) {
    console.log("handleOpen",menu.name);
  }
  if (g_activeTableValue.value !== "index") {
    g_activeTableValue.value = "index";
  }
  g_indexTableName.value = menu.name;
  router.push(menu.url);

}

function checkActive(menu:IMenu) {
    return g_indexTableName.value === menu.name;
}

</script>

<template>
    <div class="menu-header">
        <h1 style="margin: 10px;" v-show="true">XNote</h1>
    </div>
    <div class="layout-menu">
      <ul>
        <li  v-for="menu in menus" :key="menu.name">
          <a @click="handleOpen(menu)" tabindex="0" :class='{"active":checkActive(menu)}'>
            <i :class="menu.icon" class="layout-menuitem-icon"></i>
            <span class="layout-menuitem-text">{{ menu.name }}</span>
          </a>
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
