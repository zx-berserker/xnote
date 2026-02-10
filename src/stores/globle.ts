import { ref, reactive, shallowRef,shallowReactive, computed} from 'vue'
import { Table, type ITable } from '@/components/table/table';
import { Tip } from '@/lib/util.data.tip';
import { type TradingData, Trading } from '@/lib/util.data.trading';
import { ConditionVariable } from '@/lib/util.lib';
import { Favor, Hold } from '@/lib/util.data.favor.hold';
import { CacheQueue } from '@/lib/util.lib.queue';
import { defaultServerUrl } from './config';

export const g_activeTableValue = ref("index");
export const g_indexTableName = ref("Home");
export const g_isUseInternet = ref(false);
export const g_isWeekands = ref(false);
export const g_hostName = ref('');

export const g_tradingDataCount = computed(() => g_tradingDataMap.size);
export const g_tradingDataMap = shallowReactive<Map<string,TradingData>>(new Map<string,TradingData>());
export const g_tradingCount = computed(() => g_tradingMap.size);
export const g_tradingMap = shallowReactive<Map<string,Trading>>(new Map<string,Trading>());
export const g_noteCount = computed(() => g_noteMap.size);
export const g_noteMap = shallowReactive<Map<string,any>>(new Map<string,any>()); // TODO
export const g_tables = ref()
export const g_currentUser = ref()
export const g_limitData = ref(null);
export const g_limitDataCount = ref(0);
export const g_basisData = ref(null);
export const g_basisDataCount = ref(0);
export const g_ratioUpDownData = ref(null);
export const g_ratioUpDownDataCount = ref(0);
export const g_localDataInitCondiction = ref(new ConditionVariable());
export const g_favorMap = shallowReactive<Map<string,Favor>>(new Map<string,Favor>());
export const g_favorCount = computed(() => g_favorMap.size);
export const g_holdMap = shallowReactive<Map<string,Hold>>(new Map<string,Hold>());
export const g_holdCount = computed(() => g_holdMap.size);
export const g_xQuantMessageCacheQueue = shallowReactive<CacheQueue<string>>(new CacheQueue<string>(6))
export const g_serverUrl =  computed(() =>{
  if (g_hostName.value === '') {
    return defaultServerUrl;
  } else {
    return `https://${g_hostName.value}:8000`;
  }
})


