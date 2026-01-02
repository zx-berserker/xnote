import { g_activeTableValue, g_tradingDataMap, g_tradingMap } from "@/stores/globle";
import { type Component, ref} from "vue";
import NoteTable from "./NoteTable.vue";
import TradingTable from "./TradingTable.vue";
import { useTablesStore } from "@/stores/table";
import { getTradingData, Trading, type TradingData } from "@/lib/util.data.trading";
import { getTradingKey } from "@/lib/util.lib";

export enum TableType {
    TradingTable,
    NoteTable,
}

export interface ITradingTableData {
    title: string,
    tradingKey: string,
}

export interface INoteTableTableData {
  title: string,
}

export type TableData = ITradingTableData | INoteTableTableData | null;

export interface ITable {
    name:string,
    type:TableType,
    data:any,
    id: string,
}

export class Table implements ITable {
    name: string;
    type: TableType;
    data: any;
    component: Component;
    refresh = ref(0);
    id: string;

    constructor (table:ITable) {
        this.name = table.name;
        this.type = table.type;
        this.data = table.data;
        this.id = table.id
        if(this.type === TableType.NoteTable) {
            this.component = NoteTable;
        }
        else {
            this.component = TradingTable;
        }

    }

}


export const addTab = (id: string, name: string, type:TableType, data?:TableData) => {
    const tablesStore = useTablesStore();
    for(const item of tablesStore.g_tables){
        if (id == item.id) {
            g_activeTableValue.value = id;
            return;
        }
    }
    const table = new Table({name, type, data, id});
    tablesStore.g_tables.push(table);
    tablesStore.push({name, type, data, id});
    tablesStore.$persist();
    g_activeTableValue.value = id;
    // console.log(g_tables)
}



export const removeTab = (targetId: string) => {
  const tablesStore = useTablesStore();
  let activeId = "";

  for(const [index, tab] of tablesStore.g_tables.entries()) {
    if (tab.id === targetId) {
      const nextTab:Table = tablesStore.g_tables[index + 1] || tablesStore.g_tables[index - 1];
      if (nextTab) {
          activeId = nextTab.id;
      }
      else {
          activeId = "index";
      }
      break;
    }
  }

  if (g_activeTableValue.value !== "index") {
    g_activeTableValue.value = activeId;
  }
  tablesStore.replace(tablesStore.g_tables.filter((tab:Table) => tab.id !== targetId));
  tablesStore.remove(targetId);
  tablesStore.$persist();
}


export function addTradingTable(data:number|TradingData) {
  if(typeof data === "number") {
    getTradingData((tradingData: TradingData)=>{
      const tradingKey = getTradingKey(tradingData.id);
      if(!g_tradingMap.has(tradingKey)) {
        const trading = new Trading(tradingKey, tradingData);
        g_tradingMap.set(tradingKey, trading);
      }
      addTab(tradingKey, tradingData.name, TableType.TradingTable, {
        title: tradingData!.name,
        tradingKey: tradingKey,
      });
    }, data);
  }
  else {
    const tradingKey = getTradingKey(data.id);
    if(!g_tradingDataMap.has(tradingKey)) {
      g_tradingDataMap.set(tradingKey, data);
    }
    if(!g_tradingMap.has(tradingKey)) {
      const trading = new Trading(tradingKey, data);
      g_tradingMap.set(tradingKey, trading);
    }
    addTab(tradingKey,data.name, TableType.TradingTable, {
      title: data.name,
      tradingKey: tradingKey,
    });
  }
}
