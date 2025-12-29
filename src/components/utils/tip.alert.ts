import { TipType } from "@/lib/util.data.tip"
import {type HintedString} from "@primevue/core"

type AlterType = HintedString<"error" | "secondary" | "success" | "warning" | "info">

export const alertElement = {
  100:{type:"secondary" as AlterType,title:""},
  1:{type:"secondary" as AlterType,title:""},
  2:{type:"secondary" as AlterType,title:""},
  3:{type:"secondary" as AlterType,title:""},
  4:{type:"secondary" as AlterType,title:""},
  5:{type:"secondary" as AlterType,title:""},
};
alertElement[TipType.PriceDownTip] = {
  type: "info",
  title: "Price Down",
}
alertElement[TipType.PriceUpTip] = {
  type: "error",
  title: "Price Up",
}
alertElement[TipType.TimeTip] = {
  type: "warn",
  title: "Time",
}
alertElement[TipType.TurnTip] = {
  type: "success",
  title: "Turn",
}
alertElement[TipType.VolumeTip] = {
  type: "success",
  title: "Volume",
}

type ElementType =  HintedString<"info" | "secondary" | "success" | "warning" | "danger">;

export const tipElement = {
  100:{type:"secondary" as ElementType,title:"Undefine", value:0},
  1:{type:"secondary" as ElementType,title:"", value:0},
  2:{type:"secondary" as ElementType,title:"", value:0},
  3:{type:"secondary" as ElementType,title:"", value:0},
  4:{type:"secondary" as ElementType,title:"", value:0},
  5:{type:"secondary" as ElementType,title:"", value:0},
}
tipElement[TipType.Undefine] = {
  type: "secondary",
  title: "Undefine",
  value: TipType.Undefine,
}
tipElement[TipType.PriceDownTip] = {
  type: "info",
  title: "Price Down",
  value: TipType.PriceDownTip,
}
tipElement[TipType.PriceUpTip] = {
  type: "danger",
  title: "Price Up",
  value: TipType.PriceUpTip,
}
tipElement[TipType.TimeTip] = {
  type: "warn",
  title: "Time",
  value: TipType.TimeTip,
}
tipElement[TipType.TurnTip] = {
  type: "success",
  title: "Turn",
  value: TipType.TurnTip,
}
tipElement[TipType.VolumeTip] = {
  type: "success",
  title: "Volume",
  value: TipType.VolumeTip,
}
