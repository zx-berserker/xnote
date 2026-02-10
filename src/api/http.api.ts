import { testMode } from '@/stores/config';
import { xNoteGet, eastmoneyRealtimeQuoteGet, xNotePut, xNoteDelete, xNotePost, xQuantPost } from './http.config';
import type { EastmoneyQuery, TipQuery, ProductQuery, QuoteQuery, LocalQuery, FavorQuery, HoldQuery, UpdateQuoteData } from './type';


export default {
    getProductList: (params:ProductQuery) => xNoteGet('/api/v1/xquant/product/list', params),
    getQuoteDailyList: (params:QuoteQuery) => xNoteGet('/api/v1/xquant/quote_daily/list', params),
    getQuoteWeeklyList: (params:QuoteQuery) => xNoteGet('/api/v1/xquant/quote_weekly/list', params),
    getQuoteMonthlyList: (params:QuoteQuery) => xNoteGet('/api/v1/xquant/quote_monthly/list', params),


    // getRealtimeQuote: (params: EastmoneyQuery) => eastmoneyRealtimeQuoteGet('/api/qt/stock/get', params),

    getRealtimeQuote: (params: EastmoneyQuery) => eastmoneyRealtimeQuoteGet('/api/v1/xnote/proxy/eastmoney/realtime', params),
    //TODO
    getTipList: (params:TipQuery) => xNoteGet('/api/v1/xnote/tip/list',params),
    updateTip: (data:any) => xNotePut('/api/v1/xnote/tip/update',data),
    deleteTip: (data:any) => xNoteDelete('/api/v1/xnote/tip/delete',data),
    addTip: (data:any) => xNotePost('/api/v1/xnote/tip/add',data),
    getFavorList: (params:FavorQuery) => xNoteGet('/api/v1/xnote/favor/list',params),
    addFavor: (data:any) => xNotePost('/api/v1/xnote/favor/add',data),
    deleteFavor: (data:any) => xNoteDelete('/api/v1/xnote/favor/delete',data),
    getHoldList: (params:HoldQuery) => xNoteGet('/api/v1/xnote/hold/list',params),
    addHold: (data:any) => xNotePost('/api/v1/xnote/hold/add',data),
    deleteHold: (data:any) => xNoteDelete('/api/v1/xnote/hold/delete',data),

    addEventCronTask: (data:any) => xNotePost('/api/v1/xnote/event/cron/add',data),
    deleteEventCronTask: (data:any) => xNoteDelete('/api/v1/xnote/event/cron/delete',data),
    startEventCronTask: (data:any) => xNotePut('/api/v1/xnote/event/cron/start',data),
    stopEventCronTask: (data:any) => xNotePut('/api/v1/xnote/event/cron/stop',data),

    getLimitList: (data:LocalQuery) => xNoteGet('/api/v1/xnote/local/limit/list',data),
    getBasisList: (data:LocalQuery) => xNoteGet('/api/v1/xnote/local/basis/list',data),
    getRatioUpDown: (data:LocalQuery) => xNoteGet('/api/v1/xnote/local/ratioupdown/list',data),
    addLimit: (data:any) => xNotePost('/api/v1/xnote/local/limit/add',data),
    addBasis: (data:any) => xNotePost('/api/v1/xnote/local/basis/add',data),
    addRatioUpDown: (data:any) => xNotePost('/api/v1/xnote/local/ratioupdown/add',data),

    updateQuote: (data:UpdateQuoteData[]) => xQuantPost('/api/v1/xquant/update/quote', data),

};

export function getDBApiResData(res:any) {
    return JSON.parse(res.data.data)
}

export function checkDBApiResSuccess(res:any) {
  if(testMode) {
    console.log(res.data.msg);
  }
  if(res.data.msg && res.data.msg == "OK") {
    return true;
  }
  return false;
}
