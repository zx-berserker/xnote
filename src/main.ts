import { createApp } from 'vue'
import pinia from '@/stores'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import utc from 'dayjs/plugin/utc' // ES 2015

dayjs.extend(utc);

import App from './App.vue'


import Aura from '@primeuix/themes/aura';
import PrimeVue from 'primevue/config';
import ConfirmationService from 'primevue/confirmationservice';
import ToastService from 'primevue/toastservice';
import Tooltip from 'primevue/tooltip';
import StyleClass from 'primevue/styleclass';
import router from './router'

import '@/assets/tailwind.css';
import '@/assets/styles.scss';



dayjs.locale('zh-cn')
dayjs.extend(utc);
const app = createApp(App)

app.use(PrimeVue, {
    theme: {
        preset: Aura,
        options: {
            darkModeSelector: '.app-dark',
        }
    }
});
app.use(ToastService);
app.use(ConfirmationService);
app.directive('tooltip', Tooltip);
app.directive('styleclass', StyleClass);


app.use(pinia)
app.use(router)

app.mount('#app')
