import { g_activeTableValue } from "@/stores/globle";
import { type Component, ref} from "vue";
import NoteTable from "./NoteTable.vue";
import TradingTable from "./TradingTable.vue";
import { useTablesStore } from "@/stores/table";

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
    const tables = tablesStore.g_tables
    let activeId = g_activeTableValue.value;
    if (activeId === targetId) {
        tables.forEach((tab:Table, index:number) => {
            if (tab.id === activeId) {
                const nextTab = tables[index + 1] || tables[index - 1]
                if (nextTab) {
                    activeId = nextTab.id;
                }
                else {
                    activeId = "index";
                }
            }
        })
    }
    g_activeTableValue.value = activeId;
    tablesStore.replace(tablesStore.g_tables.filter((tab:Table) => tab.id !== targetId));
    tablesStore.remove(targetId);
    tablesStore.$persist();
    // console.log(g_tables)
}
