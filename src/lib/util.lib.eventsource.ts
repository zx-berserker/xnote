import { fetchEventSource } from "@microsoft/fetch-event-source";
import {  testMode, quoteUpdateServerUrl } from "@/stores/config";
import { g_cronTaskMap } from "./util.lib.cron";
import { g_xQuantMessageCacheQueue } from "@/stores/globle";
const hostName = window.location.hostname;
const serverUrl = "http://" + hostName + ":8000";
const controller = new AbortController();
const signal = controller.signal;

export const cronTaskEventSourceInit = async () => {
  const cronTaskEventSource = fetchEventSource(`${serverUrl}/api/v1/xnote/event/cron/sse`, {
    method: "GET",
    signal: signal,
    openWhenHidden: true,
    headers: {
      // 'Accept': 'text/event-stream; charset=utf-8',
      // 可以添加其他请求头，如认证信息
    },
    onmessage: (event) => {
      // 处理接收到的消息
      if (testMode) {
        console.log(event);
      }

      if (event.event == "EventCron") {
        const data = JSON.parse(event.data);
        if (g_cronTaskMap.has(data.key)) {
          const task = g_cronTaskMap.get(data.key);
          task?.main();
        }
      }
    },
    onopen: (response) => {
      return new Promise<void>((resolve, reject) => {
        if (testMode) {
          console.log("onopen:", response.status, response.headers.get("content-type"));
        }
        if (response.ok) {
          console.log("Connection opened:", response.status);
          resolve();
        } else {
          reject();
        }
      });
    },
    onerror: (error) => {
      // 错误处理
      console.log("Error:", error);
      // 5秒后重试
      return 5000;
    },
    onclose: () => {
      // 连接关闭时的回调
      console.log("Connection closed");
    },
  });
  await cronTaskEventSource
    .then(() => {})
    .catch((err) => {
      console.log("cronTaskEventSourceInit error: ", err);
    });
};

export const quoteUpdateEventSourceInit = async () => {
  const cronTaskEventSource = fetchEventSource(`${quoteUpdateServerUrl}/api/v1/xquant/update/sse`, {
    method: "GET",
    signal: signal,
    openWhenHidden: true,
    headers: {
      // 'Accept': 'text/event-stream; charset=utf-8',
      // 可以添加其他请求头，如认证信息
    },
    onmessage: (event) => {
      // 处理接收到的消息
      if (testMode) {
        console.log(event);
      }

      if (event.event == "QuoteUpdateEvent") {
        // TODO
        g_xQuantMessageCacheQueue.push(event.data)
        if(testMode) {
          console.log(event.data);
        }
      }
    },
    onopen: (response) => {
      return new Promise<void>((resolve, reject) => {
        if (testMode) {
          console.log("onopen:", response.status, response.headers.get("content-type"));
        }
        if (response.ok) {
          console.log("Connection opened:", response.status);
          resolve();
        } else {
          reject();
        }
      });
    },
    onerror: (error) => {
      // 错误处理
      console.log("Error:", error);
      // 5秒后重试
      return 5000;
    },
    onclose: () => {
      // 连接关闭时的回调
      console.log("Connection closed");
    },
  });
  await cronTaskEventSource
    .then(() => {})
    .catch((err) => {
      console.log("cronTaskEventSourceInit error: ", err);
    });
};

export function cronTaskEventSourceRelease() {
  if (testMode || true) {
    console.log("cronTaskEventSourceRelease");
  }
  controller.abort();
}

export function eventSourceInit() {
  cronTaskEventSourceInit();
  quoteUpdateEventSourceInit();
}
