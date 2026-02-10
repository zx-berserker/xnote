import axios from 'axios'
import  {type AxiosResponse } from 'axios'
import { testMode, quoteUpdateServerUrl} from '@/stores/config'
import dayjs from 'dayjs';
import { g_isUseInternet } from '@/stores/globle';
const hostName = window.location.hostname;
const serverUrl = "http://" + hostName + ":8000";


export const xNoteService = axios.create({
    baseURL: serverUrl,
    timeout: 5000
});
xNoteService.interceptors.request.use(config => config, err => Promise.reject(err));


export const eastmoneyRealtimeQuoteService = axios.create({
    baseURL:"https://71.push2.eastmoney.com/",
    timeout: 3000,
});


eastmoneyRealtimeQuoteService.interceptors.request.use(config => config, err => Promise.reject(err));


export const xQuantService = axios.create({
    baseURL: quoteUpdateServerUrl,
    timeout: 20000
});
xQuantService.interceptors.request.use(config => config, err => Promise.reject(err));


// service.interceptors.response.use((res:AxiosResponse) => {
//     if (res.status === 200) {
//         return res.data;
//     } else {
//             ElMessage({ message: `${res.data.code} - ${res.data.message}`, type: 'error' });
//         }
//     }, err => Promise.reject(err));

export function xQuantPost(url:string, data:any) {
    return new Promise((resolve, reject) => {
      xQuantService({ url, method: 'post', data}).then((res:AxiosResponse)=> resolve(res)).catch(err => reject(err));
    });
}

export function xNoteGet(url:string, params:any) {
    return new Promise((resolve, reject) => {
      xNoteService({ url, method: 'get', params}).then((res:AxiosResponse)=> resolve(res)).catch(err => reject(err));
    });
}


export function xNotePost(url:string, data:any) {
    return new Promise((resolve, reject) => {
      xNoteService({ url, method: 'post', data}).then((res:AxiosResponse)=> resolve(res)).catch(err => reject(err));
    });
}


export function xNotePut(url:string, data:any) {
    return new Promise((resolve, reject) => {
      xNoteService({ url, method: 'put', data}).then((res:AxiosResponse)=> resolve(res)).catch(err => reject(err));
    });
}


export function xNoteDelete(url:string, data:any) {
    return new Promise((resolve, reject) => {
      xNoteService({ url, method: 'delete', data}).then((res:AxiosResponse)=> resolve(res)).catch(err => reject(err));
    });
}


export function eastmoneyRealtimeQuoteGet(url:string, params:any) {
  return new Promise((resolve, reject) => {
    const id = params.exchange + "." + params.code;
    const param = {
      secid:id,
      invt:2,
      fltt:2,
      volt:2,
      fields:"f43,f46,f44,f45,f170,f47,f48,f168",
    }
    if(params.invalid === undefined || params.invalid) {
      if(g_isUseInternet.value == false || params.invalid) {
        resolve(null);
        return
      }
    }
    // eastmoneyRealtimeQuoteService
    xNoteService({ url, method: 'get', params:param }).then((res:AxiosResponse)=> {
      const time = dayjs().format("YYYY-MM-DD");
      const resData = JSON.parse(res.data.data)
      const data = {
        time: time,
        close: resData.data.f43,
        open: resData.data.f46,
        high: resData.data.f44,
        low: resData.data.f45,
        pct_chg: resData.data.f170,
        volume: resData.data.f47,
        amount: resData.data.f48,
        turn:resData.data.f168,
      }
      if(testMode) {
        console.log("res:", res.data.data)
        console.log("eastmoneyRealtimeQuoteGet id:"+id);
        console.log(data);
      }
      resolve({data});
    }).catch(err => reject(err));
  })
}

