import { testMode } from '@/stores/config';
import { xNoteGet, eastmoneyRealtimeQuoteGet, xNotePut, xNoteDelete, xNotePost } from './http.config';
import type { EastmoneyQuery, TipQuery, ProductQuery, QuoteQuery, LocalQuery, FavorQuery, HoldQuery } from './type';


export default {
    getProductList: (params:ProductQuery) => xNoteGet('/api/v1/xquant/product/list', params),
    getQuoteDailyList: (params:QuoteQuery) => xNoteGet('/api/v1/xquant/quote_daily/list', params),
    getQuoteWeeklyList: (params:QuoteQuery) => xNoteGet('/api/v1/xquant/quote_weekly/list', params),
    getQuoteMonthlyList: (params:QuoteQuery) => xNoteGet('/api/v1/xquant/quote_monthly/list', params),


    getRealtimeQuote: (params: EastmoneyQuery) => eastmoneyRealtimeQuoteGet('/api/qt/stock/get', params),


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


    getLimitList: (data:LocalQuery) => xNoteGet('/api/v1/xnote/local/limit/list',data),
    getBasisList: (data:LocalQuery) => xNoteGet('/api/v1/xnote/local/basis/list',data),
    getRatioUpDown: (data:LocalQuery) => xNoteGet('/api/v1/xnote/local/ratioupdown/list',data),
    addLimit: (data:any) => xNotePost('/api/v1/xnote/local/limit/add',data),
    addBasis: (data:any) => xNotePost('/api/v1/xnote/local/basis/add',data),
    addRatioUpDown: (data:any) => xNotePost('/api/v1/xnote/local/ratioupdown/add',data),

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
