import { ref, shallowRef } from 'vue'
import { type ITable } from '@/components/table/table'
import { defineStore } from 'pinia'

export const useTablesStore = defineStore(
  'tables',
  () => {
      const g_tables = shallowRef();
      const tables = ref<Array<ITable>>([]);
      function push(table:ITable) {
        tables.value.push(table);
      }

      function remove(id:string) {
        tables.value = tables.value.filter((item) => item.id !== id);
      }

      function replace(arry:any) {
        g_tables.value = arry;
      }
      return { g_tables, tables, push, replace, remove }
  },
  {
    persist:
    [
      {
        pick: ['tables'],
        storage:localStorage,
      },
    ]
  },
)
