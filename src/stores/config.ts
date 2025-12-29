import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useLayoutConfigStore = defineStore(
  'layoutConfig',
  () => {
    // const layoutConfig = reactive({
    //     preset: 'Aura',
    //     primary: 'emerald',
    //     surface: null,
    //     darkTheme: false,
    //     menuMode: 'static'
    // });
    //'preset', 'primary', 'surface', 'darkTheme', 'menuMode'
    const preset = ref('Aura');
    const primary = ref('emerald');
    const surface = ref('');
    const darkTheme = ref(false);
    const menuMode = ref('static');
    return {preset, primary, surface, darkTheme, menuMode};
  },
  {
    persist:
    [
      {
        pick: ['preset', 'primary', 'surface', 'darkTheme', 'menuMode'],
        storage:localStorage,
      },
    ]
  },
)

export const serverPort = 8000;
export const serverUrl = "http://localhost:" + serverPort;
export const appPort = 8080;
export const appId = "MyApp";
export const masterKey = "123456"
export const maintenanceKey = "12345678";
export const registerOff = "off";
export const analyticsOff = true;
export const xNoteDateBase = "tradenote";
export const quoteIndexLength = 50;
export const tradingTableChartUpdateTime = 1000;
export const tradingWatchTime = 5000;
export const defaultLocalDataQueryLimit = 60;

export const debugMode = true;
export const testMode = false;
